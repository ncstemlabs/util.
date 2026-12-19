import { Back, Star, StarFill } from '../icons.jsx'

export default function ToolView({ tool, category, isFavorite, onToggleFavorite, onBack, children }) {
  const { Icon } = tool
  return (
    <section className="tool-view" style={{ '--c': tool.color }} key={tool.id}>
      <button type="button" className="back" onClick={onBack}>
        <Back size={17} />
        <span>All tools</span>
      </button>

      <header className="tool-head">
        <span className="tool-icon" aria-hidden="true"><Icon size={28} /></span>
        <div className="tool-head-text">
          <span className="tool-cat">{category.name}</span>
          <h1 className="tool-title">{tool.name}</h1>
          <p className="tool-tag">{tool.tagline}</p>
        </div>
        <button
          type="button"
          className={`fav-btn ${isFavorite ? 'on' : ''}`}
          aria-pressed={!!isFavorite}
          aria-label={isFavorite ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`}
          title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          onClick={onToggleFavorite}
        >
          {isFavorite ? <StarFill size={20} /> : <Star size={20} />}
        </button>
      </header>

      <div className="tool-body">{children}</div>
    </section>
  )
}
