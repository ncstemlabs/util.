import { Star, StarFill } from '../icons.jsx'

export default function ToolCard({ tool, isFavorite, onOpen, onToggleFavorite, index = 0 }) {
  const { Icon } = tool
  return (
    <article className="tile" style={{ '--c': tool.color, '--i': Math.min(index, 12) }}>
      <button type="button" className="tile-main" onClick={() => onOpen(tool.id)} aria-label={`Open ${tool.name}`}>
        <span className="tile-icon" aria-hidden="true"><Icon size={22} /></span>
        <span className="tile-text">
          <span className="tile-name">{tool.name}</span>
          <span className="tile-tag">{tool.tagline}</span>
        </span>
      </button>
      <button
        type="button"
        className={`tile-fav ${isFavorite ? 'on' : ''}`}
        aria-pressed={!!isFavorite}
        aria-label={isFavorite ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`}
        title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        onClick={() => onToggleFavorite(tool.id)}
      >
        {isFavorite ? <StarFill size={17} /> : <Star size={17} />}
      </button>
    </article>
  )
}
