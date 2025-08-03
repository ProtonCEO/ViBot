export async function generateWithFalcon(prompt: string) {
  const response = await fetch("https://api-inference.huggingface.co/models/tiiuae/falcon-rw-1b", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.HF_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      inputs: prompt,
      parameters: {
        max_new_tokens: 60,
        temperature: 0.7,
        top_p: 0.9,
        repetition_penalty: 1.1,
      },
    }),
  });

  const result = await response.json();
  return result?.[0]?.generated_text || "No response";
}
