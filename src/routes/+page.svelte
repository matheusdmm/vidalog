<script lang="ts">
  import BmiGauge from '$lib/components/BmiGauge.svelte';
  import HabitTracker from '$lib/components/HabitTracker.svelte';
  import WeightTracker from '$lib/components/WeightTracker.svelte';
  import { calcBmi, calcBodyFat, calcIdealWeight } from '$lib/calculators';
  import type { Sex } from '$lib/types';

  const NAME_KEY = 'dashboard-username';
  let userName = $state(
    typeof localStorage !== 'undefined'
      ? (localStorage.getItem(NAME_KEY) ?? '')
      : '',
  );
  let editingName = $state(false);

  function saveName() {
    editingName = false;
    localStorage.setItem(NAME_KEY, userName);
  }

  function onNameKey(e: KeyboardEvent) {
    if (e.key === 'Enter') saveName();
    if (e.key === 'Escape') editingName = false;
  }

  let weight = $state(70);
  let height = $state(170);
  let age = $state(25);
  let sex = $state<Sex>('male');
  let waist = $state(85);
  let neck = $state(38);
  let hip = $state(95);

  const bmi = $derived(calcBmi(weight, height));
  const bodyFat = $derived(calcBodyFat(sex, height, waist, neck, hip));
  const idealWeight = $derived(calcIdealWeight(weight, height));
</script>

<svelte:head>
  <title>Health Dashboard</title>
</svelte:head>

<div class="min-h-screen bg-gray-50 p-4 md:p-8">
  <div class="max-w-5xl mx-auto space-y-6">
    <!-- Header -->
    <header class="flex items-start justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 flex items-center gap-2">
          Hello,
          {#if editingName}
            <input
              type="text"
              bind:value={userName}
              onblur={saveName}
              onkeydown={onNameKey}
              placeholder="your name"
              autofocus
              class="border-b-2 border-emerald-400 bg-transparent outline-none text-2xl font-bold text-gray-900 w-40 placeholder:text-gray-300"
            />
          {:else}
            <button
              onclick={() => (editingName = true)}
              class="group flex items-center gap-1.5 hover:text-emerald-600 transition-colors"
              title="Click to edit your name"
            >
              {userName || 'User'}
              <svg
                class="w-4 h-4 text-gray-300 group-hover:text-emerald-400 transition-colors"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path
                  d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
                />
                <path
                  d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
                />
              </svg>
            </button>
          {/if}
          !
        </h1>
        <p class="text-sm text-gray-500 mt-0.5">
          Enter your measurements to see results in real time
        </p>
      </div>
      <div class="flex items-center gap-3 mt-1">
        <a
          href="/faq"
          class="text-xs text-gray-400 hover:text-emerald-600 transition-colors flex items-center gap-1"
          title="Help & FAQ"
        >
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10" />
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          Help
        </a>
        <a
          href="/privacy"
          class="text-xs text-gray-400 hover:text-emerald-600 transition-colors flex items-center gap-1"
          title="Privacy & Data"
        >
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          Privacy
        </a>
      </div>
    </header>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Input Form -->
      <div class="lg:col-span-1">
        <div
          class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4"
        >
          <h2 class="text-lg font-semibold text-gray-800">Your Data</h2>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1"
                >Weight (kg)</label
              >
              <input
                type="number"
                inputmode="decimal"
                min="30"
                max="300"
                step="0.1"
                bind:value={weight}
                class="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1"
                >Height (cm)</label
              >
              <input
                type="number"
                inputmode="numeric"
                min="100"
                max="250"
                bind:value={height}
                class="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1"
                >Age</label
              >
              <input
                type="number"
                inputmode="numeric"
                min="10"
                max="120"
                bind:value={age}
                class="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1"
                >Sex</label
              >
              <select
                bind:value={sex}
                class="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
          </div>

          <hr class="border-gray-100" />
          <p class="text-xs text-gray-400 font-medium uppercase tracking-wide">
            For body fat %
          </p>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1"
                >Waist (cm)</label
              >
              <input
                type="number"
                inputmode="decimal"
                min="40"
                max="200"
                step="0.5"
                bind:value={waist}
                class="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1"
                >Neck (cm)</label
              >
              <input
                type="number"
                inputmode="decimal"
                min="20"
                max="80"
                step="0.5"
                bind:value={neck}
                class="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
            {#if sex === 'female'}
              <div class="col-span-2">
                <label class="block text-xs font-medium text-gray-500 mb-1"
                  >Hip (cm)</label
                >
                <input
                  type="number"
                  inputmode="decimal"
                  min="50"
                  max="200"
                  step="0.5"
                  bind:value={hip}
                  class="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>
            {/if}
          </div>
        </div>
      </div>

      <!-- Results Grid -->
      <div class="lg:col-span-2 space-y-4">
        <!-- BMI Card -->
        <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div class="flex items-start justify-between mb-2">
            <div>
              <h2 class="text-lg font-semibold text-gray-800">BMI</h2>
              <p class="text-xs text-gray-400">Body Mass Index</p>
            </div>
            <span
              class="text-xs font-semibold px-3 py-1 rounded-full"
              style="background-color: {bmi.color}22; color: {bmi.color}"
            >
              {bmi.classification}
            </span>
          </div>
          <BmiGauge value={bmi.value} color={bmi.color} />
          <div class="flex justify-between text-xs text-gray-400 mt-1 px-2">
            <span>10</span>
            <span>18.5</span>
            <span>25</span>
            <span>30</span>
            <span>35</span>
            <span>45</span>
          </div>
        </div>

        <!-- Body Fat + Ideal Weight row -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <!-- Body Fat -->
          <div
            class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
          >
            <h2 class="text-sm font-semibold text-gray-800 mb-1">Body Fat</h2>
            <p class="text-xs text-gray-400 mb-4">Navy Method</p>
            <div class="flex items-end gap-2">
              <span class="text-4xl font-bold" style="color: {bodyFat.color}">
                {bodyFat.value.toFixed(1)}<span class="text-lg font-normal"
                  >%</span
                >
              </span>
            </div>
            <span
              class="mt-2 inline-block text-xs font-semibold px-2.5 py-1 rounded-full"
              style="background-color: {bodyFat.color}22; color: {bodyFat.color}"
            >
              {bodyFat.classification}
            </span>
          </div>

          <!-- Ideal Weight -->
          <div
            class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
          >
            <h2 class="text-sm font-semibold text-gray-800 mb-1">
              Ideal Weight
            </h2>
            <p class="text-xs text-gray-400 mb-4">
              Healthy range (BMI 18.5–24.9)
            </p>
            <p class="text-2xl font-bold text-gray-800">
              {idealWeight.min.toFixed(1)} – {idealWeight.max.toFixed(1)}
              <span class="text-sm font-normal text-gray-400">kg</span>
            </p>
            {#if idealWeight.deficit !== null}
              <p class="mt-2 text-xs font-medium text-blue-500">
                Gain +{idealWeight.deficit.toFixed(1)} kg to reach the healthy range
              </p>
            {:else if idealWeight.excess !== null}
              <p class="mt-2 text-xs font-medium text-orange-500">
                Lose {idealWeight.excess.toFixed(1)} kg to reach the healthy range
              </p>
            {:else}
              <p class="mt-2 text-xs font-medium text-emerald-500">
                You're within the ideal range!
              </p>
            {/if}
          </div>
        </div>
      </div>
    </div>

    <!-- Weight Tracker -->
    <WeightTracker />

    <!-- Habit Tracker -->
    <HabitTracker />
  </div>
</div>
