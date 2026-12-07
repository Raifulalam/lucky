import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";

jest.mock("react-leaflet", () => ({
  MapContainer: ({ children }) => <div>{children}</div>,
  TileLayer: () => null,
  Marker: ({ children }) => <div>{children}</div>,
  Popup: ({ children }) => <div>{children}</div>,
}));
jest.mock("leaflet", () => {
  function MockIcon() {}
  return {
    __esModule: true,
    default: {
      Icon: MockIcon,
      icon: () => ({}),
      divIcon: () => ({}),
    },
    Icon: MockIcon,
    icon: () => ({}),
    divIcon: () => ({}),
  };
});
jest.mock("leaflet/dist/leaflet.css", () => ({}));

test("App renders Home route without crashing", async () => {
  const qc = new QueryClient();
  render(
    <QueryClientProvider client={qc}>
      <HelmetProvider>
        <App />
      </HelmetProvider>
    </QueryClientProvider>
  );
  await waitFor(() => {
    expect(screen.getAllByText(/Lucky Impex/i).length).toBeGreaterThan(0);
  }, { timeout: 10000 });
});
