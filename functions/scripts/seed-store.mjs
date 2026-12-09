import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    console.error("Set GOOGLE_APPLICATION_CREDENTIALS to a Firebase service account JSON file. Nothing was written.");
    process.exit(1);
}

const here = path.dirname(fileURLToPath(import.meta.url));
const catalogPath = path.resolve(here, "../../src/data/store-catalog.json");
const catalog = JSON.parse(readFileSync(catalogPath, "utf8"));

initializeApp({ credential: applicationDefault(), projectId: "aj-ghost" });
const db = getFirestore();
const skip = new Set(["retailerUrlField"]);

for (const book of catalog.books) {
    const data = {};
    for (const [key, value] of Object.entries(book)) {
        if (skip.has(key) || value === null || value === "") continue;
        if (key === "releaseDate") {
            data.releaseDate = Timestamp.fromDate(new Date(value));
            continue;
        }
        if (key === "bookfunnelUrl" && book.offer !== "free") continue;
        data[key] = value;
    }
    if (book.offer === "direct" && typeof book.bookfunnelUrl === "string") {
        await db.collection("bookPrivate").doc(book.id).set({ bookfunnelUrl: book.bookfunnelUrl }, { merge: true });
    }
    await db.collection("books").doc(book.id).set(data, { merge: true });
    console.log(`Wrote books/${book.id} active=${book.active} offer=${book.offer}`);
}

console.log("Seed finished. SAMPLE direct-sale rows are not part of this catalog.");
