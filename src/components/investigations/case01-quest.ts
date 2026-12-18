export type CaseClue = {
    id: string;
    no: string;
    title: string;
    before: string;
    after: string;
    spot: string;
    hint: string;
};

export const CASE_CLUES: CaseClue[] = [
    {
        id: "knock",
        no: "01",
        title: "The Knock",
        before: "Listen. Something woke him. Tap the glass.",
        after: "Three sharp raps. Knuckles on glass.",
        spot: "The windshield, where the ripples spread",
        hint: "Tap the glass to collect",
    },
    {
        id: "notice",
        no: "02",
        title: "The Notice",
        before: "A folded yellow paper. Look for the notice.",
        after: "A folded yellow paper. A notice of violation: seventy-two hours to move the vehicle.",
        spot: "The yellow notice",
        hint: "Tap the notice to collect",
    },
    {
        id: "car",
        no: "03",
        title: "The Car",
        before: "Look in the back of the car.",
        after: "A 2007 Honda Civic. A sleeping bag and empty water bottles in the back.",
        spot: "The car",
        hint: "Tap the car to collect",
    },
    {
        id: "watcher",
        no: "04",
        title: "The Watcher",
        before: "Look across the parking lot.",
        after: "Across the parking lot, a man in a gray suit leans against a black sedan. He has been there for an hour.",
        spot: "The silhouette by the sedan across the lot",
        hint: "Tap the figure to collect",
    },
];

const ORDER = ["knock", "notice", "car", "watcher"];
const POOL = ["watcher", "car", "knock", "notice"];
const STORAGE_KEY = "ajghost_case01_v1";

type Progress = {
    found: string[];
    side: boolean;
    q1: boolean;
    q2: boolean;
    order: string[];
    orderOk: boolean;
    dur: boolean;
};

type SceneStart = (
    stage: HTMLElement,
    api: { onPick: (id: string) => void; isFound: (id: string) => boolean },
) => (() => void) | void;

function fresh(): Progress {
    return { found: [], side: false, q1: false, q2: false, order: [], orderOk: false, dur: false };
}

function closestEl(target: EventTarget | null, selector: string): HTMLElement | null {
    if (!(target instanceof Element)) return null;
    const found = target.closest(selector);
    return found instanceof HTMLElement ? found : null;
}

function wants3D(): boolean {
    try {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
        if (window.matchMedia("(max-width: 820px), (pointer: coarse)").matches) return false;
        const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
        if (connection && (connection.saveData || /(^|-)2g$|^3g$/.test(connection.effectiveType || ""))) return false;
        const canvas = document.createElement("canvas");
        if (!(canvas.getContext("webgl2") || canvas.getContext("webgl"))) return false;
        return true;
    } catch {
        return false;
    }
}

export function startQuest(root: HTMLElement): () => void {
    const $ = (selector: string, base?: ParentNode) => (base || root).querySelector(selector);
    const $$ = <T extends Element = Element>(selector: string, base?: ParentNode) => Array.from((base || root).querySelectorAll<T>(selector));
    const byId = (id: string) => CASE_CLUES.find((clue) => clue.id === id);

    let state = fresh();
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) state = Object.assign(fresh(), JSON.parse(raw) as Partial<Progress>);
        if (!Array.isArray(state.found)) state.found = [];
        if (!Array.isArray(state.order)) state.order = [];
    } catch {
        state = fresh();
    }

    const list = $("#clueList");
    if (list && !list.querySelector(".clue")) {
        for (const clue of CASE_CLUES) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "clue";
            button.dataset.clue = clue.id;
            button.innerHTML = `<span class="tag-hole"></span><span class="no">${clue.no}</span><span class="state">Not found</span><h3>${clue.title}</h3><p></p><span class="hint"></span><span class="spot"></span>`;
            list.appendChild(button);
        }
    }

    let toastTimer = 0;
    let orderWrong = false;
    const wrongPick: Record<string, string> = {};
    let disposed = false;
    let sceneStop: (() => void) | undefined;
    let idleId = 0;
    let loadTimer = 0;
    let onLoad: (() => void) | null = null;

    function save() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch {
            /* progress stays on the page if storage is blocked */
        }
    }

    function toast(message: string) {
        const node = $("#toast");
        if (!(node instanceof HTMLElement)) return;
        node.textContent = message;
        node.classList.add("show");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => node.classList.remove("show"), 1800);
    }

    const count = () => state.found.length;
    const has = (id: string) => state.found.includes(id);
    const triviaOpen = () => count() === 4;
    const triviaDone = () => state.q1 && state.q2;
    const complete = () => state.orderOk && state.dur;

    function renderQ(question: string, solved: boolean, answer: string, okMessage: string, noMessage: string) {
        const feedback = $(`#q${question}fb`);
        for (const option of $$<HTMLButtonElement>(`.opt[data-q="${question}"]`)) {
            option.classList.remove("is-correct", "is-wrong");
            if (solved) {
                option.disabled = true;
                if (option.dataset.v === answer) option.classList.add("is-correct");
            } else {
                option.disabled = false;
                if (wrongPick[question] === option.dataset.v) option.classList.add("is-wrong");
            }
        }
        if (!(feedback instanceof HTMLElement)) return;
        if (solved) {
            feedback.className = "feedback ok";
            feedback.innerHTML = `<span class="mark">&#10003;</span>${okMessage}`;
        } else if (wrongPick[question]) {
            feedback.className = "feedback no";
            feedback.innerHTML = `<span class="mark">&#10005;</span>${noMessage}`;
        } else {
            feedback.className = "feedback";
            feedback.textContent = "";
        }
    }

    function chip(id: string, inSlot: boolean) {
        const clue = byId(id);
        const button = document.createElement("button");
        button.type = "button";
        button.className = "chip";
        button.dataset.clue = id;
        button.draggable = !inSlot;
        button.innerHTML = `<span class="cn">${clue?.no ?? ""}</span>${clue?.title ?? ""}`;
        button.setAttribute("aria-label", `${inSlot ? "Remove " : "Place "}${clue?.title ?? "clue"}`);
        return button;
    }

    function renderOrder() {
        const slots = $("#slots");
        const pool = $("#pool");
        if (!(slots instanceof HTMLElement) || !(pool instanceof HTMLElement)) return;
        slots.innerHTML = "";
        pool.innerHTML = "";
        for (let index = 0; index < 4; index += 1) {
            const item = document.createElement("li");
            item.className = "slot";
            item.dataset.i = String(index);
            item.innerHTML = `<span class="sn">0${index + 1}</span>`;
            const id = state.order[index];
            if (id) {
                item.classList.add("filled");
                item.appendChild(chip(id, true));
            } else {
                const placeholder = document.createElement("span");
                placeholder.className = "ph";
                placeholder.textContent = "Tap or drop a clue here";
                item.appendChild(placeholder);
            }
            slots.appendChild(item);
        }
        for (const id of POOL) {
            if (!state.order.includes(id)) pool.appendChild(chip(id, false));
        }
        if (!pool.children.length) {
            const note = document.createElement("span");
            note.className = "note";
            note.textContent = "All four placed. Check the order.";
            pool.appendChild(note);
        }
        const feedback = $("#orderFb");
        if (feedback instanceof HTMLElement) {
            if (state.orderOk) {
                feedback.className = "feedback ok";
                feedback.innerHTML = `<span class="mark">&#10003;</span>In order. The case file is complete.`;
            } else if (orderWrong) {
                feedback.className = "feedback no";
                feedback.innerHTML = `<span class="mark">&#10005;</span>Not that order. Think about what came first: the knock.`;
            } else {
                feedback.className = "feedback";
                feedback.textContent = "";
            }
        }
        const check = $("#checkOrder");
        const clear = $("#clearOrder");
        if (check instanceof HTMLButtonElement) check.disabled = state.orderOk;
        if (clear instanceof HTMLButtonElement) clear.disabled = state.orderOk;
        for (const item of $$<HTMLButtonElement>("#slots .chip, #pool .chip")) {
            if (state.orderOk) item.disabled = true;
        }
    }

    function render() {
        const foundCount = count();
        for (const button of $$<HTMLButtonElement>("#clueList .clue")) {
            const clue = byId(button.dataset.clue || "");
            if (!clue) continue;
            const found = has(clue.id);
            button.classList.toggle("found", found);
            button.setAttribute("aria-pressed", found ? "true" : "false");
            const stateLabel = $(".state", button);
            const copy = $("p", button);
            const hint = $(".hint", button);
            const spot = $(".spot", button);
            if (stateLabel) stateLabel.textContent = found ? "Found" : "Not found";
            if (copy) copy.textContent = found ? clue.after : clue.before;
            if (hint) hint.textContent = found ? `Clue logged · ${state.found.indexOf(clue.id) + 1} found` : `Not found · ${clue.hint}`;
            if (spot) spot.textContent = found ? `Found at: ${clue.spot}` : "";
        }

        const sideCard = $("#sideCard");
        sideCard?.classList.toggle("found", state.side);
        const sideLabel = $("#sideLabel");
        if (sideLabel) {
            sideLabel.textContent = state.side ? "Side clue found" : "Side clue";
            sideLabel.classList.toggle("side-label", !state.side);
        }
        const sideText = $("#sideText");
        if (sideText) {
            sideText.textContent = state.side
                ? "An old laptop, hidden in a closet. A side clue that points ahead to Digital Ascent, out now on Amazon."
                : "Not one of the four case clues. Find it for a look ahead.";
        }
        const sideHint = $("#sideHint");
        if (sideHint) sideHint.textContent = state.side ? "Side clue · Digital Ascent" : "Optional · tap to find";
        const sideLink = $("#sideLink");
        if (sideLink instanceof HTMLElement) sideLink.hidden = !state.side;

        for (const hotspot of $$<HTMLButtonElement>(".hot")) {
            const id = hotspot.dataset.clue || "";
            const found = id === "laptop" ? state.side : has(id);
            hotspot.classList.toggle("found", found);
            hotspot.setAttribute("aria-pressed", found ? "true" : "false");
        }

        const trailCount = $("#trailN");
        if (trailCount) trailCount.textContent = String(foundCount);
        const trailItems = $$<HTMLElement>("#trailList li");
        trailItems.forEach((item, index) => {
            const found = has(item.dataset.clue || "");
            item.classList.toggle("done", found);
            item.classList.remove("current");
            const tag = $(".evtag", item);
            if (tag) tag.innerHTML = found ? "&#10003;" : `0${index + 1}`;
        });
        if (foundCount < 4) {
            trailItems.find((item) => !has(item.dataset.clue || ""))?.classList.add("current");
        }
        for (const counter of $$("[data-count]")) counter.textContent = `(${foundCount}/4)`;

        const sideState = $("#sideState");
        if (sideState) {
            sideState.textContent = state.side ? "found" : "not found";
            sideState.className = state.side ? "ok" : "";
        }

        const open = triviaOpen();
        const triviaLock = $("#triviaLock");
        const triviaGrid = $("#triviaGrid");
        if (triviaLock instanceof HTMLElement) triviaLock.hidden = open;
        if (triviaGrid instanceof HTMLElement) triviaGrid.hidden = !open;
        $("#triviaGate")?.classList.toggle("open", open);
        const triviaLockCount = $("#triviaLockN");
        if (triviaLockCount) triviaLockCount.textContent = `${foundCount}/4`;
        const triviaState = $("#triviaState");
        if (triviaState) {
            triviaState.textContent = !open ? "closed" : triviaDone() ? "passed" : "open";
            triviaState.className = triviaDone() ? "ok" : "";
        }
        renderQ("1", state.q1, "72", "Correct. Seventy-two hours. The gate is open.", "Not quite. Read the notice again.");
        renderQ("2", state.q2, "A", "Correct. A man in a gray suit. He has been there for an hour.", "Not quite. Look across the parking lot again.");

        const investigationOpen = triviaDone();
        const investLock = $("#investLock");
        const investBody = $("#investBody");
        if (investLock instanceof HTMLElement) investLock.hidden = investigationOpen;
        if (investBody instanceof HTMLElement) investBody.hidden = !investigationOpen;
        $("#investGate")?.classList.toggle("open", investigationOpen);
        const investState = $("#investState");
        if (investState) {
            investState.textContent = !investigationOpen
                ? "opens after the trivia gate"
                : complete()
                    ? "complete"
                    : state.orderOk
                        ? "one question left"
                        : "open";
            investState.className = complete() ? "ok" : "";
        }
        renderOrder();
        const duration = $("#durQ");
        if (duration instanceof HTMLElement) duration.hidden = !state.orderOk;
        renderQ("3", state.dur, "hour", "Correct. An hour.", "Not quite. Look at the watcher clue again.");
        const done = $("#complete");
        if (done instanceof HTMLElement) done.hidden = !complete();
        const lockedCount = $("#lockedN");
        if (lockedCount) lockedCount.textContent = `${foundCount}/4`;
        const lockedGate = $("#lockedGate");
        if (lockedGate) lockedGate.textContent = triviaDone() ? "passed" : "closed";
        const lockedLine = $("#lockedLine");
        if (lockedLine) {
            lockedLine.textContent = complete()
                ? "Chapter 1 investigation complete. Chapter 2 opens later."
                : "The next chapter opens later. Finish the Chapter 1 investigation first.";
        }
    }

    function collect(id: string, silent = false) {
        if (id === "laptop") {
            if (state.side) return;
            state.side = true;
            save();
            render();
            if (!silent) toast("Side clue logged");
            return;
        }
        if (has(id)) return;
        state.found.push(id);
        save();
        render();
        if (!silent) toast(`Clue logged · ${count()}/4`);
    }

    function onClick(event: Event) {
        const clueTarget = closestEl(event.target, "[data-clue]");
        if (clueTarget && (clueTarget.classList.contains("clue") || clueTarget.classList.contains("hot"))) {
            if (clueTarget.id === "sideCard" && closestEl(event.target, "a")) return;
            collect(clueTarget.dataset.clue || "");
            return;
        }
        const option = closestEl(event.target, ".opt");
        if (option instanceof HTMLButtonElement && !option.disabled) {
            const question = option.dataset.q || "";
            const value = option.dataset.v || "";
            const answers: Record<string, string> = { "1": "72", "2": "A", "3": "hour" };
            if (value === answers[question]) {
                if (question === "1") state.q1 = true;
                if (question === "2") state.q2 = true;
                if (question === "3") state.dur = true;
                delete wrongPick[question];
            } else {
                wrongPick[question] = value;
            }
            save();
            render();
            if (question !== "3" && triviaDone()) toast("Trivia gate passed");
            if (question === "3" && state.dur) toast("Chapter 1 complete");
            return;
        }
        const placed = closestEl(event.target, ".chip");
        if (placed instanceof HTMLButtonElement && !placed.disabled && !state.orderOk) {
            const id = placed.dataset.clue || "";
            const at = state.order.indexOf(id);
            if (at > -1) state.order.splice(at, 1);
            else if (state.order.length < 4) state.order.push(id);
            orderWrong = false;
            save();
            render();
        }
    }

    function onCheck() {
        const feedback = $("#orderFb");
        if (state.order.length < 4) {
            orderWrong = false;
            if (feedback instanceof HTMLElement) {
                feedback.className = "feedback no";
                feedback.innerHTML = `<span class="mark">&#10005;</span>Place all four clues first.`;
            }
            return;
        }
        state.orderOk = state.order.join() === ORDER.join();
        orderWrong = !state.orderOk;
        save();
        render();
        if (state.orderOk) toast("In order");
    }

    function onClear() {
        state.order = [];
        orderWrong = false;
        save();
        render();
    }

    function onReset() {
        state = fresh();
        for (const key of Object.keys(wrongPick)) delete wrongPick[key];
        orderWrong = false;
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch {
            /* ignore */
        }
        render();
        toast("Progress reset");
        window.scrollTo({ top: 0 });
    }

    let dragId: string | null = null;
    function onDragStart(event: DragEvent) {
        const item = closestEl(event.target, ".chip");
        if (!item || !root.contains(item)) return;
        dragId = item.dataset.clue || null;
        if (dragId) event.dataTransfer?.setData("text/plain", dragId);
    }
    function onDragOver(event: DragEvent) {
        if (closestEl(event.target, "#slots, #pool")) event.preventDefault();
    }
    function onDrop(event: DragEvent) {
        if (state.orderOk || !dragId) return;
        const inSlots = closestEl(event.target, "#slots");
        const inPool = closestEl(event.target, "#pool");
        if (!inSlots && !inPool) return;
        event.preventDefault();
        const at = state.order.indexOf(dragId);
        if (inSlots) {
            if (at > -1) state.order.splice(at, 1);
            const slot = closestEl(event.target, ".slot");
            let index = slot ? Number(slot.dataset.i) : state.order.length;
            if (index > state.order.length) index = state.order.length;
            state.order.splice(index, 0, dragId);
        } else if (at > -1) {
            state.order.splice(at, 1);
        }
        dragId = null;
        orderWrong = false;
        save();
        render();
    }

    function onSideLinkClick(event: Event) {
        event.stopPropagation();
    }

    root.addEventListener("click", onClick);
    root.addEventListener("dragstart", onDragStart);
    root.addEventListener("dragover", onDragOver);
    root.addEventListener("drop", onDrop);
    $("#sideLink")?.addEventListener("click", onSideLinkClick);
    $("#checkOrder")?.addEventListener("click", onCheck);
    $("#clearOrder")?.addEventListener("click", onClear);
    $("#resetBtn")?.addEventListener("click", onReset);

    render();

    function beginScene() {
        if (disposed || !wants3D()) return;
        const stage = $("#stage");
        if (!(stage instanceof HTMLElement)) return;
        const loadScene = new Function("return import('/investigations/case-01/scene3d.js')") as () => Promise<{ start: SceneStart }>;
        loadScene()
            .then((mod) => {
                if (disposed) return;
                const stop = mod.start(stage, {
                    onPick: (id) => collect(id),
                    isFound: (id) => (id === "laptop" ? state.side : has(id)),
                });
                if (typeof stop === "function") sceneStop = stop;
            })
            .catch(() => {
                /* keep the still */
            });
    }

    function scheduleScene() {
        if (disposed) return;
        const ric = (window as Window & { requestIdleCallback?: (cb: () => void, options?: { timeout: number }) => number }).requestIdleCallback;
        if (ric) idleId = ric(() => beginScene(), { timeout: 2500 });
        else loadTimer = window.setTimeout(beginScene, 600);
    }

    if (document.readyState === "complete") scheduleScene();
    else {
        onLoad = scheduleScene;
        window.addEventListener("load", scheduleScene, { once: true });
    }

    return () => {
        disposed = true;
        window.clearTimeout(toastTimer);
        window.clearTimeout(loadTimer);
        if (idleId && "cancelIdleCallback" in window) window.cancelIdleCallback(idleId);
        if (onLoad) window.removeEventListener("load", onLoad);
        root.removeEventListener("click", onClick);
        root.removeEventListener("dragstart", onDragStart);
        root.removeEventListener("dragover", onDragOver);
        root.removeEventListener("drop", onDrop);
        $("#sideLink")?.removeEventListener("click", onSideLinkClick);
        $("#checkOrder")?.removeEventListener("click", onCheck);
        $("#clearOrder")?.removeEventListener("click", onClear);
        $("#resetBtn")?.removeEventListener("click", onReset);
        sceneStop?.();
    };
}
