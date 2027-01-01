<script setup lang="ts">
/** A hue from 0 to 359. Lightness and saturation are fixed so every color stays readable. */
const model = defineModel<number>({ required: true })

const swatches = [
  { hue: 30, name: 'Orange' },
  { hue: 0, name: 'Red' },
  { hue: 340, name: 'Rose' },
  { hue: 300, name: 'Magenta' },
  { hue: 265, name: 'Violet' },
  { hue: 210, name: 'Blue' },
  { hue: 180, name: 'Cyan' },
  { hue: 150, name: 'Green' },
  { hue: 100, name: 'Lime' },
  { hue: 45, name: 'Amber' },
  { hue: 15, name: 'Coral' },
  { hue: 55, name: 'Yellow' },
  { hue: 80, name: 'Olive' },
  { hue: 125, name: 'Leaf' },
  { hue: 165, name: 'Teal' },
  { hue: 195, name: 'Sky' },
  { hue: 230, name: 'Indigo' },
  { hue: 320, name: 'Pink' },
]
</script>

<template>
  <fieldset>
    <legend class="mb-1.5 text-xs font-semibold">Color</legend>
    <div class="flex flex-wrap gap-2">
      <label v-for="{ hue, name } in swatches" :key="hue" class="relative cursor-pointer">
        <input
          v-model="model"
          type="radio"
          name="hue"
          class="peer sr-only"
          :value="hue"
          :aria-label="name"
        />
        <span
          class="block size-9.5 rounded-[10px] border-2 border-line peer-checked:border-ink peer-checked:ring-2 peer-checked:ring-ink peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-focus"
          :style="{ backgroundColor: `hsl(${hue} 55% 45%)` }"
          :title="name"
        />
      </label>
    </div>
    <label class="mt-3 grid gap-2 text-xs font-semibold">
      Custom color
      <input v-model.number="model" type="range" min="0" max="359" class="hue-slider" />
    </label>
  </fieldset>
</template>

<style scoped>
/* Slider parts can only be styled with vendor selectors, which cannot share one rule */
.hue-slider {
  appearance: none;
  width: 100%;
  height: 14px;
  border-radius: 99px;
  background: linear-gradient(
    90deg,
    hsl(0 55% 45%),
    hsl(60 55% 45%),
    hsl(120 55% 45%),
    hsl(180 55% 45%),
    hsl(240 55% 45%),
    hsl(300 55% 45%),
    hsl(359 55% 45%)
  );
  cursor: pointer;
}

.hue-slider::-webkit-slider-thumb {
  appearance: none;
  width: 22px;
  height: 22px;
  border: 3px solid var(--ink);
  border-radius: 50%;
  background: #fff;
}

.hue-slider::-moz-range-thumb {
  box-sizing: border-box;
  width: 22px;
  height: 22px;
  border: 3px solid var(--ink);
  border-radius: 50%;
  background: #fff;
}
</style>
