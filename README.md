# Jewel Paints — Vite Prototype

A Vite-powered SPA that lets users calculate paint requirements, generate
quotes, place orders, and track delivery. Data persists in `localStorage`.

The Product Data page lets you enter paint product details, save them in the
current browser, and download the saved entries as `jewel-paints-products.json`.
This browser-only feature does not write to a server-side file.

## Getting started

```bash
npm install
npm run dev       # http://localhost:5173
```

## Deploying to Render

Connect this repository to Render and create a Blueprint. Render will use
`render.yaml` to install dependencies, build the Vite app, and run the Node
server that serves the generated pages. The app's interactive features run in
the browser, and its data is stored in that browser's `localStorage`; this
deployment does not add a server-side API or shared database.