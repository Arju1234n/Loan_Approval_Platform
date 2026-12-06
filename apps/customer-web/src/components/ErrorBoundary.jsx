import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error.' }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="cw-auth-page">
          <div className="cw-card" style={{ maxWidth: 460 }}>
            <h1 className="cw-page-title">Something went wrong</h1>
            <p className="cw-page-sub" style={{ marginTop: 8 }}>{this.state.message}</p>
            <button
              type="button"
              className="cw-btn cw-btn-primary"
              style={{ marginTop: 18 }}
              onClick={() => window.location.assign('/dashboard')}
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
