import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NotificationProvider } from "./Components/NotificationContext";
import { UserProvider } from "./Components/UserContext";
import { CartProvider } from "./Components/CreateReducer";
import Home from "./Pages/HomePage/Home";

test("Home renders without crashing", () => {
  const qc = new QueryClient();
  render(
    <QueryClientProvider client={qc}>
      <HelmetProvider>
        <NotificationProvider>
          <UserProvider>
            <CartProvider>
              <MemoryRouter initialEntries={["/"]}>
                <Home />
              </MemoryRouter>
            </CartProvider>
          </UserProvider>
        </NotificationProvider>
      </HelmetProvider>
    </QueryClientProvider>
  );
  expect(screen.getByText(/Lucky Impex/i)).toBeTruthy();
});
