<script lang="ts">
  const KEYS = ['dashboard-username', 'imc-habits', 'weight-history'];

  let deleted = $state(false);
  let confirmOpen = $state(false);

  function deleteAll() {
    KEYS.forEach((k) => localStorage.removeItem(k));
    deleted = true;
    confirmOpen = false;
  }
</script>

<svelte:head>
  <title>Privacidade & Dados — Health Dashboard</title>
</svelte:head>

<div class="min-h-screen bg-gray-50 p-4 md:p-8">
  <div class="max-w-2xl mx-auto space-y-6">
    <header class="flex items-center gap-3">
      <a
        href="/"
        class="text-gray-400 hover:text-emerald-600 transition-colors"
        aria-label="Voltar"
      >
        <svg
          class="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M19 12H5M12 5l-7 7 7 7" />
        </svg>
      </a>
      <h1 class="text-2xl font-bold text-gray-900">Privacidade & Seus Dados</h1>
    </header>

    <!-- LGPD compliance card -->
    <div
      class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4"
    >
      <div class="flex items-center gap-2">
        <span
          class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-emerald-100"
        >
          <svg
            class="w-4 h-4 text-emerald-600"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        </span>
        <h2 class="text-lg font-semibold text-gray-800">
          Conformidade com a LGPD
        </h2>
      </div>

      <p class="text-sm text-gray-600 leading-relaxed">
        Este aplicativo está em conformidade com a
        <strong
          >Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD)</strong
        >. Respeitamos seus direitos como titular de dados pessoais, incluindo o
        direito de acesso, correção, portabilidade e exclusão das suas
        informações.
      </p>

      <ul class="text-sm text-gray-600 space-y-2 list-none">
        {#each ['Nenhum dado é enviado a servidores externos.', 'Todas as informações ficam armazenadas exclusivamente no seu próprio navegador (localStorage).', 'Não utilizamos cookies de rastreamento nem ferramentas de análise de terceiros.', 'Você pode exportar ou excluir seus dados a qualquer momento.'] as item}
          <li class="flex items-start gap-2">
            <svg
              class="w-4 h-4 text-emerald-500 mt-0.5 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
            {item}
          </li>
        {/each}
      </ul>
    </div>

    <!-- What is stored -->
    <div
      class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4"
    >
      <h2 class="text-lg font-semibold text-gray-800">O que é armazenado</h2>
      <p class="text-sm text-gray-500">
        Os dados abaixo existem apenas localmente no seu dispositivo e nunca
        saem dele.
      </p>

      <div class="divide-y divide-gray-50">
        {#each [{ label: 'Nome de usuário', key: 'dashboard-username', desc: 'Apelido exibido no cabeçalho do dashboard.' }, { label: 'Histórico de peso', key: 'weight-history', desc: 'Registros de data e peso para o gráfico de progresso.' }, { label: 'Hábitos diários', key: 'imc-habits', desc: 'Lista de hábitos criados e seus registros de conclusão.' }] as row}
          <div
            class="py-3 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4"
          >
            <span class="text-sm font-medium text-gray-700 sm:w-44 shrink-0"
              >{row.label}</span
            >
            <div class="flex-1 min-w-0">
              <p class="text-xs text-gray-400">{row.desc}</p>
              <code class="text-xs text-gray-400 font-mono">{row.key}</code>
            </div>
          </div>
        {/each}
      </div>
    </div>

    <!-- Delete data -->
    <div
      class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4"
    >
      <h2 class="text-lg font-semibold text-gray-800">Excluir meus dados</h2>
      <p class="text-sm text-gray-600">
        Ao clicar em <strong>Excluir todos os dados</strong>, todas as
        informações armazenadas no seu navegador por este aplicativo serão
        permanentemente removidas. Esta ação não pode ser desfeita.
      </p>

      {#if deleted}
        <div
          class="flex items-center gap-2 text-sm text-emerald-600 font-medium bg-emerald-50 rounded-xl px-4 py-3"
        >
          <svg
            class="w-4 h-4 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
          Dados excluídos com sucesso.
        </div>
      {:else if confirmOpen}
        <div class="rounded-xl border border-red-100 bg-red-50 p-4 space-y-3">
          <p class="text-sm font-medium text-red-700">
            Tem certeza? Esta ação é irreversível.
          </p>
          <div class="flex gap-3">
            <button
              onclick={deleteAll}
              class="bg-red-500 hover:bg-red-600 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors"
            >
              Sim, excluir tudo
            </button>
            <button
              onclick={() => (confirmOpen = false)}
              class="border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-medium px-4 py-2 rounded-xl transition-colors"
            >
              Cancelar
            </button>
          </div>
        </div>
      {:else}
        <button
          onclick={() => (confirmOpen = true)}
          class="border border-red-200 text-red-500 hover:bg-red-50 text-sm font-medium px-4 py-2 rounded-xl transition-colors"
        >
          Excluir todos os dados
        </button>
      {/if}
    </div>

    <p class="text-xs text-gray-400 text-center pb-4">
      Dúvidas? Abra um issue no github que entraremos em contato o mais rápido
      possivel.
    </p>
  </div>
</div>
