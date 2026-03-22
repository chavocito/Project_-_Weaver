<template>
  <div class="app-shell">
    <header class="site-header">
      <NuxtLink to="/" class="logo">Giftwind</NuxtLink>
      <nav class="nav-links">
        <NuxtLink to="/dashboard">Dashboard</NuxtLink>
        <NuxtLink to="/cards/new" class="primary">Create Card</NuxtLink>
      </nav>
    </header>
    <main class="site-main">
      <NuxtPage />
    </main>
    <footer class="site-footer">
      Crafted for moments that matter.
    </footer>
  </div>
</template>
