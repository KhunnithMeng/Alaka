<script setup lang="ts">
import BrandLogo from '@/components/ui/BrandLogo.vue'
</script>

<template>
  <div class="flex flex-col justify-between gap-8 bg-sidebar p-6 text-white md:px-14 md:py-8">
    <BrandLogo />

    <div class="max-md:hidden">
      <p class="max-w-[12ch] text-[40px] leading-[1.15] font-bold tracking-tight">
        Know where your money goes.
      </p>
      <p class="mt-3 text-sidebar-text">Track income and spending in one simple place.</p>

      <!-- Fixed marketing sample. Never show real figures before sign-in. -->
      <div class="mt-8 max-w-[340px] rounded-card border border-white/15 bg-white/8 p-6">
        <p class="text-xs text-sidebar-text">Total balance (sample)</p>
        <p class="mb-3 text-[32px] leading-normal font-bold">$2,416.55</p>
        <dl class="divide-y divide-white/13 border-t border-white/13">
          <div class="flex justify-between py-2">
            <dt>Salary</dt>
            <dd class="text-sidebar-positive">+$1,500.00</dd>
          </div>
          <div class="flex justify-between py-2">
            <dt>Monthly rent</dt>
            <dd class="text-sidebar-negative">-$450.00</dd>
          </div>
        </dl>
      </div>
    </div>

    <p class="text-xs text-sidebar-text max-md:hidden">Your finances, clearly organized.</p>
  </div>
</template>
