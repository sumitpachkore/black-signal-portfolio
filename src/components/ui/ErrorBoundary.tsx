"use client";

import { Component, type ReactNode } from "react";

/** Isolates an interactive module: if it crashes, the rest of the page keeps working. */
export class ErrorBoundary extends Component<{ children: ReactNode; label?: string; fallback?: ReactNode }, { error: boolean }> {
  state = { error: false };

  static getDerivedStateFromError() {
    return { error: true };
  }

  componentDidCatch(error: unknown) {
    if (process.env.NODE_ENV !== "production") console.error(error);
  }

  render() {
    if (this.state.error) {
      return (
        this.props.fallback ?? (
          <div role="alert" className="border border-line p-6">
            <p className="label text-alert">Module offline</p>
            <p className="mt-2 text-sm text-ash">{this.props.label ?? "This section"} hit an error. The rest of the site still works.</p>
            <button type="button" className="chip mt-4 hover:text-bone" onClick={() => this.setState({ error: false })}>
              Try again
            </button>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
