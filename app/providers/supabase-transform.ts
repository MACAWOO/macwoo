import { defineProvider } from '@nuxt/image/runtime'

const OBJECT_PATH = '.supabase.co/storage/v1/object/public/'
const RENDER_PATH = '.supabase.co/storage/v1/render/image/public/'

// Sends raster images stored on Supabase through its transformation endpoint,
// which resizes them and serves WebP to browsers that accept it. Everything
// else (local files, SVG, GIF, other hosts) is returned untouched.
export default defineProvider({
  getImage: (src, { modifiers }) => {
    if (!src.includes(OBJECT_PATH) || !/\.(jpe?g|png|webp)$/i.test(src)) {
      return { url: src }
    }
    // No width unless a caller asks for one, so large images stay sharp on
    // high-density screens. `resize=contain` keeps the aspect ratio when a
    // width is given (the default crops).
    const size = modifiers.width ? `&width=${modifiers.width}&resize=contain` : ''
    return { url: `${src.replace(OBJECT_PATH, RENDER_PATH)}?quality=85${size}` }
  }
})
