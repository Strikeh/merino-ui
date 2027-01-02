import { Read } from "./short-read";

// The article the demo, the cover and the settings preview read. It is no part of the installed item.

function AirPaths() {
  return (
    <svg
      viewBox="0 0 320 112"
      role="img"
      aria-label="Light from a low sun crosses far more air than light from overhead"
      className="block w-full rounded-card border border-(--merino-control-edge) bg-fill text-fg"
    >
      <path d="M8 108Q160 36 312 108" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M8 52Q160 12 312 52"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="3 4"
        opacity="0.6"
      />
      <path d="M160 8V71" stroke="currentColor" strokeWidth="2" />
      <path d="M312 71H160" stroke="currentColor" strokeWidth="4" />
      <circle cx="160" cy="72" r="4" fill="currentColor" />
      <g fill="currentColor" fontSize="12">
        <text x="170" y="22">
          Overhead: little air
        </text>
        <text x="312" y="64" textAnchor="end">
          Low sun: much more
        </text>
      </g>
    </svg>
  );
}

export function SkyArticle() {
  return (
    <>
      <h2>Why the evening sky turns red</h2>
      <p>
        <Read level={1}>
          The evening sky turns red because sunlight loses its blue on the long way through the air.
        </Read>{" "}
        <Read level={2}>
          Air scatters blue light almost six times as much as red, and that scattered blue is the
          daytime sky.
        </Read>{" "}
        <Read level={3}>
          Near sunset the light <a href="#light-paths">crosses almost forty times as much air</a> as
          when the sun is overhead, so little blue is left.
        </Read>{" "}
        What reaches your eyes is mostly orange and red, and the clouds above you are lit by the
        same light.
      </p>
      <figure data-read="3" id="light-paths">
        <AirPaths />
        <figcaption>Light of a low sun crosses far more air. Not to scale.</figcaption>
      </figure>
      <h3>Why some evenings are redder</h3>
      <p>
        <Read level={1}>The strongest reds come with clean air and high clouds.</Read>{" "}
        <Read level={3}>
          Those clouds still catch the light when the ground below them already lies in shadow.
        </Read>{" "}
        <Read level={2}>
          After a large volcanic eruption, sunsets can glow red around the world for months.
        </Read>
      </p>
      <h3>How to catch a good one</h3>
      <ul>
        <li data-read="2">
          Stay at least twenty minutes after sunset, when high clouds often turn their deepest red.
        </li>
        <li data-read="3">
          Choose an evening with thin, high clouds and a clear strip above the western horizon.
        </li>
        <li>Find an open view to the west, such as a hill, a beach or a top floor.</li>
      </ul>
    </>
  );
}
