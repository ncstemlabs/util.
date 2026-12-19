import { Component } from 'react'

// Keeps one broken tool from taking down the whole app.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    console.error('Tool crashed:', error)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="card output-card error">
        <div className="stack-sm">
          <span className="error-text">Something went wrong in this tool.</span>
          <button
            type="button"
            className="btn ghost sm"
            onClick={() => {
              this.setState({ failed: false })
              if (this.props.onReset) this.props.onReset()
            }}
          >
            Back to all tools
          </button>
        </div>
      </div>
    )
  }
}
