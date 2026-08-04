import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { ShortlistProvider } from './context/ShortlistContext.jsx';
import { InterviewProvider } from './context/InterviewContext.jsx';
import { AssessmentProvider } from './context/AssessmentContext.jsx';
import { JobOfferProvider } from './context/JobOfferContext.jsx';
import { KanbanProvider } from './context/KanbanContext.jsx';

import { Provider } from 'react-redux';
import { store } from './store/store.js';

import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Uncaught error:", error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', background: '#222', color: '#ff6b6b', minHeight: '100vh', fontFamily: 'monospace' }}>
          <h2>Something went wrong.</h2>
          <details style={{ whiteSpace: 'pre-wrap' }}>
            {this.state.error && this.state.error.toString()}
            <br />
            {this.state.errorInfo && this.state.errorInfo.componentStack}
          </details>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <Provider store={store}>
        <ShortlistProvider>
          <InterviewProvider>
            <AssessmentProvider>
              <JobOfferProvider>
                <KanbanProvider>
                  <App />
                </KanbanProvider>
              </JobOfferProvider>
            </AssessmentProvider>
          </InterviewProvider>
        </ShortlistProvider>
      </Provider>
    </ErrorBoundary>
  </StrictMode>,
)
