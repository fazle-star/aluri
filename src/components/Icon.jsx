import { icons } from '../data/icons.js'
export default function Icon({ name }) {
  // SVG paths are bundled locally. Never insert editor or history text as SVG.
  return (
    <svg
      aria-hidden="true"
      className="icon"
      viewBox="0 0 24 24"
      dangerouslySetInnerHTML={{ __html: icons[name] || icons.info }}
    />
  )
}
