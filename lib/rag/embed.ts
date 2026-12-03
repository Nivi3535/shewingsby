import {
  pipeline,
  type FeatureExtractionPipeline,
} from "@huggingface/transformers";

// Must match the vector(384) column and the embeddingModel default in schema.prisma
export const EMBEDDING_MODEL = "all-MiniLM-L6-v2";
export const EMBEDDING_DIMENSIONS = 384;

// Load the model only once, then reuse it (loading takes a second or two)
//lazy initialisation with Promise caching.
let extractor: Promise<FeatureExtractionPipeline> | null = null;

function getExtractor() {
  if (extractor === null) {
    extractor = pipeline("feature-extraction", `Xenova/${EMBEDDING_MODEL}`, {
      dtype: "q8",
    }).catch((error) => {
      extractor = null;
      throw error;
    });
  }

  return extractor;
}

// Text in → 384 numbers out
export async function embed(text: string): Promise<number[]> {
  const model = await getExtractor();
  const output = await model(text, { pooling: "mean", normalize: true });
  return Array.from(output.data as Float32Array);
}
