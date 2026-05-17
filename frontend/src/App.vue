<template>
  <div class="min-h-screen bg-slate-100 flex flex-col">
    <AppHeader />
    <main class="flex-1">
      <router-view />
    </main>
    <footer class="text-center text-xs text-slate-400 py-4 border-t border-slate-200">
      DCF 工具 &copy; {{ new Date().getFullYear() }}
    </footer>
  </div>
</template>

<script setup lang="ts">
import AppHeader from '@/components/AppHeader.vue'
</script>
