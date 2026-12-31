import { Component, type ReactNode } from "react";

/** Three.js needs WebGL 2, which browsers turn off when graphics acceleration is off. */
function hasWebGL2(): boolean {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

const webgl2Available = hasWebGL2();

function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div
      role="alert"
      className="flex h-full items-center justify-center overflow-auto bg-slate-100 p-4"
    >
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
        <p className="text-xs font-semibold text-slate-500">Solar Atlas</p>
        <h1 className="mt-1 text-xl font-bold text-slate-900">{title}</h1>
        <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600">
          {children}
        </div>
        <button
          onClick={() => window.location.reload()}
          className="mt-5 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
        >
          Reload page
        </button>
      </div>
    </div>
  );
}

/** Shows an explanation instead of a blank page when the 3D map cannot run. */
export class StartupGuard extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!webgl2Available) {
      return (
        <Notice title="Turn on graphics acceleration to see the map">
          <p>This 3D map needs WebGL 2, which isn't available in your browser right now.</p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>In Chrome or Edge, open Settings, then System.</li>
            <li>Turn on graphics (or hardware) acceleration.</li>
            <li>Restart the browser and open this page again.</li>
          </ol>
          <p>If that doesn't help, update your browser or try another device.</p>
        </Notice>
      );
    }
    if (this.state.failed) {
      return (
        <Notice title="The map stopped working">
          <p>Something went wrong while showing the 3D map. Reloading usually fixes it.</p>
        </Notice>
      );
    }
    return this.props.children;
  }
}
