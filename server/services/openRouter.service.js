import axios from "axios"

// Free models from diverse providers — Feb 2026
// Having different providers prevents one provider overload from blocking all calls
const FREE_MODELS = [
    "arcee-ai/trinity-large-preview:free",              // ✅ Confirmed working — Arcee 400B MoE
    "qwen/qwen3-coder:free",                            // Qwen3 Coder 480B — best for DSA/code
    "meta-llama/llama-3.3-70b-instruct:free",           // Llama 3.3 70B (Together AI)
    "google/gemma-3-27b-it:free",                       // Gemma 3 27B (Google)
    "z-ai/glm-4.5-air:free",                            // GLM 4.5 Air (Z.ai)
    "stepfun/step-3.5-flash:free",                      // StepFun 196B
    "arcee-ai/trinity-mini:free",                       // Arcee Trinity Mini 26B
    "mistralai/mistral-small-3.1-24b-instruct:free",    // Mistral Small 3.1
    "google/gemma-3-12b-it:free",                       // Gemma 3 12B
    "nousresearch/hermes-3-llama-3.1-405b:free",        // Hermes 3 405B
    "cognitivecomputations/dolphin-mistral-24b-venice-edition:free", // Venice 24B
    "nvidia/nemotron-nano-9b-v2:free",                  // NVIDIA Nemotron 9B
];

// Only the OpenRouter ACCOUNT-LEVEL daily quota should stop the retry loop.
// Provider-level 429s (overloaded backend) should let us try the next model.
const isAccountDailyLimit = (status, errMsg) =>
    status === 429 && (
        errMsg.includes('free-models-per-day') ||
        errMsg.includes('daily free') ||
        errMsg.includes('usage limit') ||
        errMsg.includes('account-level') ||
        errMsg.includes('you have exceeded')
    );

export const askAi = async (messages) => {
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
        throw new Error("Messages array is empty.");
    }

    let lastError = null;

    for (const model of FREE_MODELS) {
        try {
            const response = await axios.post(
                "https://openrouter.ai/api/v1/chat/completions",
                { model, messages },
                {
                    headers: {
                        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
                        "Content-Type": "application/json",
                        "HTTP-Referer": "https://interview-iq.app",
                        "X-Title": "InterviewIQ",
                    },
                    timeout: 60000,
                }
            );

            const content = response?.data?.choices?.[0]?.message?.content;
            if (!content || !content.trim()) {
                console.warn(`Model ${model} returned empty — trying next.`);
                lastError = 'Empty response';
                continue;
            }

            console.log(`✓ AI responded via: ${model}`);
            return content;

        } catch (error) {
            const status = error.response?.status;
            const errBody = error.response?.data;
            const errMsg = (errBody?.error?.message || errBody?.message || error.message || '').toLowerCase();

            console.warn(`Model ${model} failed (HTTP ${status ?? 'timeout'}): ${errMsg.slice(0, 200)}`);

            // Only abort the whole loop if it's the OpenRouter account daily cap
            if (isAccountDailyLimit(status, errMsg)) {
                throw new Error('Daily free request limit reached. Resets at midnight UTC. Add credits at openrouter.ai to continue without waiting.');
            }

            // 404 data-policy: skip silently (user hasn't enabled free-model publication)
            // 429 provider overload: skip to next model
            // timeout: skip to next model
            lastError = errMsg || `HTTP ${status}`;
            continue;
        }
    }

    console.error("All AI models failed. Last error:", lastError);
    throw new Error(`All AI models failed. Last error: ${lastError || 'unknown'}. Please check your OpenRouter API key and ensure free models are enabled at openrouter.ai/settings/privacy`);
}
