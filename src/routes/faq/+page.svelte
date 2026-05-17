<script lang="ts">
  let open = $state<Record<string, boolean>>({});
  let copied = $state(false);

  function toggle(id: string) {
    open[id] = !open[id];
  }

  const llmPrompt = `I want to import my weight history into a health app.
Please convert the measurements below into a JSON file using exactly this format:

{
  "weightHistory": [
    { "date": "YYYY-MM-DD", "weight": 0.0 }
  ]
}

Rules:
- "date" must be in YYYY-MM-DD format
- "weight" must be a number in kilograms (no units in the value)
- Sort entries from oldest to newest

Here are my measurements:
[describe your weights here, e.g. "Jan 5 2026 – 82 kg, Jan 12 2026 – 81.5 kg"]`;

  function copyPrompt() {
    navigator.clipboard.writeText(llmPrompt);
    copied = true;
    setTimeout(() => (copied = false), 2000);
  }
</script>

<svelte:head>
  <title>Help & FAQ — Health Dashboard</title>
</svelte:head>

<div class="min-h-screen bg-gray-50 p-4 md:p-8">
  <div class="max-w-2xl mx-auto space-y-6">

    <header class="flex items-center gap-3">
      <a
        href="/"
        class="text-gray-400 hover:text-emerald-600 transition-colors"
        aria-label="Back"
      >
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M19 12H5M12 5l-7 7 7 7" />
        </svg>
      </a>
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Help & FAQ</h1>
        <p class="text-sm text-gray-400 mt-0.5">Common questions about the Health Dashboard</p>
      </div>
    </header>

    <!-- Section: Weight JSON -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <h2 class="text-xs font-semibold text-gray-400 uppercase tracking-widest px-6 pt-5 pb-3">
        Weight History
      </h2>

      <!-- LLM item — rendered separately so we can embed the copy button -->
      <div class="border-t border-gray-50">
        <button
          class="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-gray-50 transition-colors"
          onclick={() => toggle('json-llm')}
          aria-expanded={open['json-llm'] ?? false}
        >
          <span class="text-sm font-medium text-gray-800">
            I'm not technical — can an AI assistant create the file for me?
          </span>
          <svg
            class="w-4 h-4 text-gray-400 shrink-0 ml-4 transition-transform duration-200 {open['json-llm'] ? 'rotate-180' : ''}"
            viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
        {#if open['json-llm']}
          <div class="px-6 pb-5 space-y-4">
            <p class="text-sm text-gray-600 leading-relaxed">
              Yes! Just copy the prompt below, paste it into
              <strong>ChatGPT, Claude, Gemini</strong>, or any other AI assistant,
              replace the placeholder with your actual weights, and paste the
              JSON it gives back into a <code class="font-mono bg-gray-100 px-1 rounded">.json</code> file.
              Then click <strong>Import JSON</strong> in the Weight Over Time section.
            </p>

            <!-- Prompt box -->
            <div class="relative rounded-xl border border-gray-200 bg-gray-50">
              <pre class="text-xs text-gray-600 leading-relaxed whitespace-pre-wrap font-mono p-4 pr-24">{llmPrompt}</pre>
              <button
                onclick={copyPrompt}
                class="absolute top-3 right-3 flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors
                  {copied
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                    : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-100'}"
              >
                {#if copied}
                  <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Copied!
                {:else}
                  <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                  Copy
                {/if}
              </button>
            </div>

            <p class="text-xs text-gray-400">
              Example of what to add at the end of the prompt:<br />
              <span class="font-mono">"Jan 3 2026 – 90 kg, Jan 10 2026 – 89 kg, Feb 1 2026 – 87.5 kg"</span>
            </p>
          </div>
        {/if}
      </div>

      {#each [
        {
          id: 'json-format',
          q: 'What format does the JSON import accept?',
          body: `
The importer accepts two formats — a wrapped object or a plain array.

Wrapped object (recommended, same format as the Export button):

{
  "weightHistory": [
    { "date": "2026-01-10", "weight": 82.5 },
    { "date": "2026-01-17", "weight": 81.0 },
    { "date": "2026-02-03", "weight": 79.4 }
  ]
}

Plain array (also accepted):

[
  { "date": "2026-01-10", "weight": 82.5 },
  { "date": "2026-01-17", "weight": 81.0 }
]

Rules:
• "date" must be a string in YYYY-MM-DD format.
• "weight" must be a number (kg), not a string.
• Importing merges with existing data — same date overwrites the old value.
• Invalid rows are silently skipped, so the rest still imports.
          `.trim(),
        },
        {
          id: 'json-create',
          q: 'How do I create a weight history JSON from scratch?',
          body: `
Open any plain text editor (Notepad, VS Code, etc.), paste the template below,
fill in your dates and weights, then save the file with a .json extension.

{
  "weightHistory": [
    { "date": "2026-01-01", "weight": 85.0 },
    { "date": "2026-01-08", "weight": 84.2 },
    { "date": "2026-01-15", "weight": 83.5 }
  ]
}

Then go to the Weight Over Time section, click "Import JSON",
and select the file you just saved.
          `.trim(),
        },
        {
          id: 'json-spreadsheet',
          q: 'Can I export from a spreadsheet like Excel or Google Sheets?',
          body: `
Yes. If you track weight in a spreadsheet, export it as CSV, then
convert to JSON using any free online CSV→JSON tool.

Make sure the output matches the expected shape:
• One column named "date" (YYYY-MM-DD)
• One column named "weight" (number, no units)

The wrapped object format is easiest to produce manually if you
copy-paste from a converter.
          `.trim(),
        },
      ] as item}
        <div class="border-t border-gray-50">
          <button
            class="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-gray-50 transition-colors"
            onclick={() => toggle(item.id)}
            aria-expanded={open[item.id] ?? false}
          >
            <span class="text-sm font-medium text-gray-800">{item.q}</span>
            <svg
              class="w-4 h-4 text-gray-400 shrink-0 ml-4 transition-transform duration-200 {open[item.id] ? 'rotate-180' : ''}"
              viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
          {#if open[item.id]}
            <div class="px-6 pb-5">
              <pre class="text-xs text-gray-600 leading-relaxed whitespace-pre-wrap font-sans">{item.body}</pre>
            </div>
          {/if}
        </div>
      {/each}
    </div>

    <!-- Section: Calculations -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <h2 class="text-xs font-semibold text-gray-400 uppercase tracking-widest px-6 pt-5 pb-3">
        How the calculations work
      </h2>

      {#each [
        {
          id: 'calc-bmi',
          q: 'How is BMI calculated?',
          body: `
BMI (Body Mass Index) = weight (kg) ÷ height (m)²

Example: 75 kg, 175 cm → 75 ÷ (1.75²) = 24.5

Ranges used:
  < 18.5     Underweight
  18.5–24.9  Normal weight
  25–29.9    Overweight
  30–34.9    Obesity I
  35–39.9    Obesity II
  ≥ 40       Obesity III

Note: BMI does not account for muscle mass, bone density, or age —
treat it as one signal among several, not a diagnosis.
          `.trim(),
        },
        {
          id: 'calc-bodyfat',
          q: 'How is Body Fat % calculated?',
          body: `
The app uses the U.S. Navy circumference method, which estimates
body fat from waist, neck (and hip for women) measurements.

Men:
  495 ÷ (1.0324 − 0.19077 × log10(waist − neck)
                + 0.15456 × log10(height)) − 450

Women:
  495 ÷ (1.29579 − 0.35004 × log10(waist + hip − neck)
                  + 0.221   × log10(height)) − 450

All measurements in cm. This method has ±3–4% accuracy compared
to DEXA scans. Measure waist at the narrowest point, neck just
below the larynx, and hip at the widest point.
          `.trim(),
        },
        {
          id: 'calc-idealweight',
          q: 'How is the Ideal Weight range calculated?',
          body: `
The range shown is the weight band that keeps BMI between
18.5 and 24.9 for your height:

  Min = 18.5 × height (m)²
  Max = 24.9 × height (m)²

It tells you the healthiest weight range based purely on height —
not a personal target, since muscle mass and frame size matter too.
          `.trim(),
        },
      ] as item}
        <div class="border-t border-gray-50">
          <button
            class="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-gray-50 transition-colors"
            onclick={() => toggle(item.id)}
            aria-expanded={open[item.id] ?? false}
          >
            <span class="text-sm font-medium text-gray-800">{item.q}</span>
            <svg
              class="w-4 h-4 text-gray-400 shrink-0 ml-4 transition-transform duration-200 {open[item.id] ? 'rotate-180' : ''}"
              viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
          {#if open[item.id]}
            <div class="px-6 pb-5">
              <pre class="text-xs text-gray-600 leading-relaxed whitespace-pre-wrap font-sans">{item.body}</pre>
            </div>
          {/if}
        </div>
      {/each}
    </div>

    <!-- Section: Habits -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <h2 class="text-xs font-semibold text-gray-400 uppercase tracking-widest px-6 pt-5 pb-3">
        Daily Habits
      </h2>

      {#each [
        {
          id: 'habit-streak',
          q: 'How are streaks counted?',
          body: `
A streak counts consecutive calendar days (ending today) on which
you marked the habit as done. If you miss a day the streak resets to 0.

The 🔥 badge appears once the streak reaches 2 or more days.

Tip: complete your habits before midnight — the app uses your
device's local date, so if you're in a different timezone the
day rolls over accordingly.
          `.trim(),
        },
        {
          id: 'habit-delete',
          q: 'Can I delete a habit without losing others?',
          body: `
Yes. Hover over any habit row and an × button appears on the right.
Clicking it removes only that habit and its history.

To clear all habits at once, use the "Excluir todos os dados"
option on the Privacy page — but note that wipes everything,
including weight history and your name.
          `.trim(),
        },
      ] as item}
        <div class="border-t border-gray-50">
          <button
            class="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-gray-50 transition-colors"
            onclick={() => toggle(item.id)}
            aria-expanded={open[item.id] ?? false}
          >
            <span class="text-sm font-medium text-gray-800">{item.q}</span>
            <svg
              class="w-4 h-4 text-gray-400 shrink-0 ml-4 transition-transform duration-200 {open[item.id] ? 'rotate-180' : ''}"
              viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
          {#if open[item.id]}
            <div class="px-6 pb-5">
              <pre class="text-xs text-gray-600 leading-relaxed whitespace-pre-wrap font-sans">{item.body}</pre>
            </div>
          {/if}
        </div>
      {/each}
    </div>

    <!-- Section: Data -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <h2 class="text-xs font-semibold text-gray-400 uppercase tracking-widest px-6 pt-5 pb-3">
        Your data
      </h2>

      {#each [
        {
          id: 'data-storage',
          q: 'Where is my data stored?',
          body: `
Everything stays in your browser's localStorage — nothing is
sent to any server. This means:

• Data is private to your device and browser.
• Clearing browser data or using a different browser starts fresh.
• Use the Export JSON button to back up your weight history
  before switching browsers or devices.

For full details see the Privacy page (shield icon in the header).
          `.trim(),
        },
        {
          id: 'data-backup',
          q: 'How do I back up and restore my data?',
          body: `
Weight history: click "Export JSON" in the Weight Over Time section.
Save the file somewhere safe. To restore, click "Import JSON" and
select the file — it will merge with whatever is already there.

Habits: there is no export for habits yet. You can read the raw
data by opening DevTools → Application → Local Storage and copying
the value of the "imc-habits" key.

Name: stored under "dashboard-username" in localStorage.
          `.trim(),
        },
      ] as item}
        <div class="border-t border-gray-50">
          <button
            class="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-gray-50 transition-colors"
            onclick={() => toggle(item.id)}
            aria-expanded={open[item.id] ?? false}
          >
            <span class="text-sm font-medium text-gray-800">{item.q}</span>
            <svg
              class="w-4 h-4 text-gray-400 shrink-0 ml-4 transition-transform duration-200 {open[item.id] ? 'rotate-180' : ''}"
              viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
          {#if open[item.id]}
            <div class="px-6 pb-5">
              <pre class="text-xs text-gray-600 leading-relaxed whitespace-pre-wrap font-sans">{item.body}</pre>
            </div>
          {/if}
        </div>
      {/each}
    </div>

    <p class="text-xs text-gray-400 text-center pb-4">
      Still have questions? Open an issue on GitHub and we'll get back to you.
    </p>

  </div>
</div>
