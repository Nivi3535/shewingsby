import "dotenv/config"; // must be first: loads DATABASE_URL from .env before prisma starts
import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import prisma from "../lib/prisma";
import { embed, EMBEDDING_MODEL } from "../lib/rag/embed";

// 1. Read all Markdown files
async function readKnowledgeFiles() {
  const directory = path.join(process.cwd(), "knowledge");

  const files = await fs.readdir(directory);

  return files.filter((file) => file.endsWith(".md"));
}

// 2. Parse Markdown into chunks
//Heading-based chunking
//Heading-based chunking (you already have this).
//Recursive chunking.
//Token counting and size limits.
//Overlapping chunks.
//Metadata storage.
//Vector similarity search.
//Reranking retrieved results.

function parseMarkdown(content: string, source: string) {
  const sections = content.split(/^## /m);

  return sections
    .slice(1)
    .map((section) => {
      const [heading, ...lines] = section.trim().split("\n");

      return {
        source,
        heading: heading.trim(),
        content: lines.join("\n").trim(),
      };
    })
    .filter((chunk) => chunk.content.length > 0);
}

// 3. Process each file
async function ingest() {
  const sources: string[] = [];
  const files = await readKnowledgeFiles();

  for (const file of files) {
    console.log(`Processing ${file}`);

    const source = path.basename(file, ".md");
    sources.push(source);

    const filePath = path.join(process.cwd(), "knowledge", file);

    const content = await fs.readFile(filePath, "utf-8");

    const chunks = parseMarkdown(content, source);

    // 4. Generate embeddings
    for (const chunk of chunks) {
      const text = `${chunk.heading}\n${chunk.content}`;

      const embedding = await embed(text);
      const vector = `[${embedding.join(",")}]`;

      // 5. Save in database
      await prisma.$executeRaw`
        INSERT INTO "KnowledgeChunk" (id, source, heading, content, embedding, "embeddingModel", "updatedAt")
        VALUES (${randomUUID()}, ${chunk.source}, ${chunk.heading}, ${chunk.content}, ${vector}::vector, ${EMBEDDING_MODEL}, NOW())
        ON CONFLICT (source, heading) DO UPDATE SET
          content = EXCLUDED.content,
          embedding = EXCLUDED.embedding,
          "embeddingModel" = EXCLUDED."embeddingModel",
          "updatedAt" = NOW()
      `;

      // Adapt this to your Prisma model and vector integration.
      console.log({
        source,
        heading: chunk.heading,
        content: chunk.content,
        dimensions: embedding.length,
      });
    }
    await prisma.knowledgeChunk.deleteMany({
      where: { source, heading: { notIn: chunks.map((c) => c.heading) } },
    });

    console.log(`${source}: ${chunks.length} chunks`);
  }
  await prisma.knowledgeChunk.deleteMany({
    where: { source: { notIn: sources } },
  });

  await prisma.$disconnect();
  console.log("Done");
}

ingest()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
