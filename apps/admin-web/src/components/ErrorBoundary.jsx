import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected admin console error.' }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="ops-auth-page">
          <div className="ops-auth-card">
            <h1 className="ops-page-title">Console Error</h1>
            <p className="ops-page-sub" style={{ marginTop: 8 }}>{this.state.message}</p>
            <button type="button" className="ops-btn ops-btn-primary" style={{ marginTop: 16 }} onClick={() => window.location.assign('/')}>
              Reload Console
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
