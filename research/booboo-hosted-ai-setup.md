# Booboo hosted AI: Firebase setup required

Status: not connected to a hosted model. The current production chatbot combines verified directory lookups with optional browser-local writing assistance. UI delays and a warmer prompt do not turn that into a hosted conversational model. No API credential, model subscription or AI backend is configured, and no billing plan has been changed.

## What the owner needs to enable

1. In [Navora’s Firebase console](https://console.firebase.google.com/project/navora-9ec63/overview), review **Usage and billing**. Deploying a Cloud Functions backend requires a billing-linked **Blaze** project. It has no-cost allowances, but usage can incur charges. Set budget alerts and model-account spending limits before activation. Budget alerts are not hard spending caps. See [Firebase function prerequisites](https://firebase.google.com/docs/functions/get-started).
2. Create a model-provider account and obtain a project API key. For OpenAI, check whether you can [claim eligible ChatGPT API credits](https://developers.openai.com/api/docs/guides/chatgpt-api-credits), then verify the balance and model quotas in the API organization. A ChatGPT subscription does not automatically establish API access or credits. See the [OpenAI quickstart](https://developers.openai.com/api/docs/quickstart).
3. Store the key in **Firebase Secret Manager**, not Firebase web configuration, GitHub Pages, browser storage or chat. Once billing and the provider are ready, sign into the Firebase CLI with `npx firebase-tools@latest login`. The CLI can then prompt securely with: `npx firebase-tools@latest functions:secrets:set BOOBOO_API_KEY --project navora-9ec63`. [Firebase secrets documentation](https://firebase.google.com/docs/functions/config-env#secret-manager).
4. Register Navora Web with **Firebase App Check** using an appropriate web attestation provider, and authorize the deployed domain. The public site key can be configured in the website; private/debug credentials stay out of the repository. Enforce App Check on the AI callable. [Callable App Check enforcement](https://firebase.google.com/docs/app-check/cloud-functions).
5. Implement and test the signed-in callable, then enable the client integration only after the actual provider quota is verified. Use the existing Firebase Authentication session, require a verified account, bound input/output size and context, and enforce server-side per-user and project request budgets. Never expose the provider key in the client. The client SDK automatically supplies auth/App Check tokens, and [callable functions support streaming](https://firebase.google.com/docs/functions/callable#send_and_receive_streaming_results).

Steps 1 and 2 require the owner’s account/billing decisions. They have not been performed automatically. The website remains on GitHub Pages; the protected AI function would run in Firebase.

## Free-tier findings checked December 23, 2026

- [Groq’s current general chat free-plan table](https://console.groq.com/docs/rate-limits) lists 10 requests/minute, 100 requests/day and 8K tokens/minute for GPT OSS 120B and 20B. Actual organization limits can differ. A 100/day allowance is not sustained 100/hour capacity, and several messages from each user consume several requests. Groq-hosted GPT OSS is an open-weight model, not the ChatGPT service. Its [data controls](https://console.groq.com/docs/your-data) need review before student essays are sent.
- [Cerebras](https://inference-docs.cerebras.ai/support/rate-limits) currently offers a credit/time-bounded trial rather than an automatically renewing free tier.
- The [Gemini Developer API terms](https://aistudio.google.com/docs/terms#age-requirements) exclude API clients directed toward or likely accessed by under-18 users. That is a material fit issue for an undergraduate admissions app. Do not silently connect a free Gemini Developer API project to Navora as a shortcut. Google’s paid enterprise offerings have their own terms and pricing and need separate review.
- OpenAI may provide [promotional API credits to eligible ChatGPT plans](https://developers.openai.com/api/docs/guides/chatgpt-api-credits). Availability, expiration, remaining balance and rate limits must be checked in the owner’s organization. No specific credit allowance is assumed here.

## How the conversation integration should work

`Navora chat → authenticated/App Check-protected Firebase callable → one configured model provider → streamed reply`

Send recent user **and assistant** messages, the student’s explicitly shared intended major/year and comparison constraints, and a small set of relevant directory facts with official links. Use selected tracker stages/dates only with clear disclosure. Do not automatically include saved application notes, Google name/email, passport data or bank documents. Show the provider and what is shared before the first hosted request, and update the privacy page before enabling it.

Make the model respond to the situation already described: do not repeatedly ask for a budget, major or draft the student has supplied. Keep official facts separate from suggestions, preserve unknown or old data labels, and never turn SAT/GPA or historical aid averages into admission odds or guaranteed awards. Do not describe a model reply as a live official-source verification.

## Activation checks

- No secret in public source, built assets, screenshots or logs.
- Anonymous, invalid-token and missing-attestation calls are rejected.
- Context omits saved notes and unintended identity fields; account changes cancel pending UI output and clear conversation history.
- Follow-up tests cover an already shared budget, a changing major, a pending application, a draft already pasted, and an unverified school policy.
- Load-test at least 10 separate test users/minute and 100/hour with realistic conversation lengths in a staging project. Count messages and tokens as well as users. A mocked backend test alone does not establish provider capacity.
- Test limits, timeouts, refusal responses, 429 retry messaging and accessible streaming on desktop/mobile. Preserve directory access when the model is unavailable, clearly indicating that mode.

No live AI capacity is certified until these prerequisites are complete.
