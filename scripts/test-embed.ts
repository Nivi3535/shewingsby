import { embed } from "../lib/rag/embed";

// with normalize: true, multiplying two vectors gives their similarity (1 = same meaning)
function similarity(a: number[], b: number[]) {
  return a.reduce((sum, value, i) => sum + value * b[i], 0);
}

async function main() {
  const refund1 = await embed("When will I get my refund?");
  const refund2 = await embed("How many days until my money comes back?");
  const sizes = await embed("Which sizes do kids kurtas come in?");

  console.log("numbers per text:", refund1.length);
  console.log("first 5 numbers:", refund1.slice(0, 5));
  console.log("refund vs money back:", similarity(refund1, refund2).toFixed(3));
  console.log("refund vs sizes:     ", similarity(refund1, sizes).toFixed(3));
}

main();
