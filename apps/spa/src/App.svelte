<script>
  import Navbar from './components/Navbar.svelte';
  import NIP5ABanner from './components/NIP5ABanner.svelte';
  import LandingPage from './components/LandingPage.svelte';
  import { onMount, onDestroy } from 'svelte';
  import { DeployerWidget } from '@nsite/deployer';
  import { clearAnonymousKey } from '@nsite/deployer/nostr';
  import { base36Encode } from '@nsite/deployer/base36';
  import { hexToBytes } from 'nostr-tools/utils';

  // Session state for Navbar (synced from DeployerWidget auth-change events)
  let sessionPubkey = null;
  let sessionDisplayName = null;
  let sessionAvatar = null;
  let sessionNpub = null;
  let sessionSignerType = null;
  let deployNsec = null;

  // Whether the login modal inside DeployerWidget should open
  // (Navbar login click triggers DeployerWidget's built-in auth)
  let showLoginModal = false;

  // ---------------------------------------------------------------------------
  // Routing: '/' -> informational landing, '/deploy' -> web deployer
  // ---------------------------------------------------------------------------
  let path = typeof window !== 'undefined' ? window.location.pathname : '/';
  $: route = path.replace(/\/+$/, '') || '/';
  $: isDeploy = route === '/deploy';

  function navigate(to) {
    if (to === path) return;
    window.history.pushState({}, '', to);
    path = to;
    window.scrollTo(0, 0);
  }

  function handlePopState() {
    path = window.location.pathname;
  }

  onMount(() => {
    window.addEventListener('popstate', handlePopState);
  });

  onDestroy(() => {
    window.removeEventListener('popstate', handlePopState);
  });

  function handleAuthChange(e) {
    const { pubkey, signerType, authenticated } = e.detail;
    if (authenticated) {
      sessionPubkey = pubkey;
      sessionSignerType = signerType;
      // displayName and avatar may come in later profile fetch
      // DeployerWidget stores them internally; we get them from the initial auth event
    } else {
      sessionPubkey = null;
      sessionDisplayName = null;
      sessionAvatar = null;
      sessionNpub = null;
      sessionSignerType = null;
      deployNsec = null;
    }
  }

  function handleDeploySuccess(e) {
    // Update session info from deploy success (covers anonymous deploy case)
    if (e.detail?.pubkey) {
      sessionPubkey = e.detail.pubkey;
    }
  }

  function handleNavbarLogout() {
    // Navbar handles clearAnonymousKey internally
    // Reset local session state
    sessionPubkey = null;
    sessionDisplayName = null;
    sessionAvatar = null;
    sessionNpub = null;
    sessionSignerType = null;
    deployNsec = null;
    // Force page reload to reset DeployerWidget internal state
    window.location.reload();
  }
</script>

<!-- App shell -->
<div class="min-h-screen bg-slate-900 text-gray-100">

  <NIP5ABanner />

  <Navbar
    pubkey={sessionPubkey}
    displayName={sessionDisplayName}
    avatar={sessionAvatar}
    npub={sessionNpub}
    signerType={sessionSignerType}
    {deployNsec}
    onLoginClick={() => (showLoginModal = true)}
    on:logout={handleNavbarLogout}
  />

  <main>

   {#if isDeploy}
    <!-- Hero: full viewport -->
    <section class="min-h-screen flex flex-col items-center justify-center px-4">
      <div class="text-center mb-10">
        <button
          on:click={() => navigate('/')}
          class="text-sm text-slate-400 hover:text-purple-300 transition-colors mb-6 inline-flex items-center gap-1"
        >
          ← Back to nsite.run
        </button>
        <h1 class="text-5xl md:text-6xl font-bold tracking-tight mb-4">
          Deploy to the <span class="text-purple-400">decentralized web</span>
        </h1>
        <p class="text-slate-400 text-xl max-w-xl mx-auto">
          Drop your <span class="font-semibold">static website</span> files below. No account needed.
        </p>
      </div>

      <div class="w-full max-w-2xl">
        <DeployerWidget
          on:deploy-success={handleDeploySuccess}
          on:auth-change={handleAuthChange}
        />
      </div>
    </section>
   {:else}
    <LandingPage {navigate} />
   {/if}

  </main>

</div>
