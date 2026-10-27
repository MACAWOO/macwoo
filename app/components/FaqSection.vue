<script setup lang="ts">
export interface FaqItem {
  question: string
  answer: string
}

interface Props {
  items: FaqItem[]
  // Absolute URL of the page the FAQ lives on; anchors the FAQPage node.
  pageUrl: string
  heading?: string
}

const props = withDefaults(defineProps<Props>(), {
  heading: 'Frequently Asked Questions'
})

// FAQPage JSON-LD mirrors the visible questions word for word. Answer engines
// (AI Overviews, ChatGPT search, Perplexity) lift self-contained Q&A pairs
// directly, and the markup must match on-page text to be trusted.
useHead({
  script: [
    {
      key: 'faq-jsonld',
      type: 'application/ld+json',
      innerHTML: ldJson({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        '@id': `${props.pageUrl}#faq`,
        'url': props.pageUrl,
        'mainEntity': props.items.map(item => ({
          '@type': 'Question',
          'name': item.question,
          'acceptedAnswer': {
            '@type': 'Answer',
            'text': item.answer
          }
        }))
      })
    }
  ]
})
</script>

<template>
  <section
    id="faq"
    class="bg-white py-16 md:py-20"
    aria-labelledby="faq-heading"
  >
    <div class="max-w-[1120px] mx-auto px-6">
      <h2
        id="faq-heading"
        class="text-[#0596B8] text-[36px] md:text-[48px] leading-tight font-medium mb-8 md:mb-10"
        style="font-family: 'Fredoka', sans-serif;"
      >
        {{ heading }}
      </h2>
      <div class="divide-y divide-zinc-200 border-y border-zinc-200">
        <div
          v-for="item in items"
          :key="item.question"
          class="py-6 md:py-7"
        >
          <h3
            class="text-brand-dark text-[20px] md:text-[24px] font-medium leading-snug mb-2"
            style="font-family: 'Bricolage Grotesque', sans-serif;"
          >
            {{ item.question }}
          </h3>
          <p
            class="text-black/80 text-[16px] md:text-[18px] leading-[28px] max-w-[900px]"
            style="font-family: 'Bricolage Grotesque', sans-serif;"
          >
            {{ item.answer }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
