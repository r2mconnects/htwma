import { describe, expect, it, vi, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ComponentType } from "react";
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useNavigate: () => vi.fn(),
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}));
vi.mock("@/components/site/Logo", () => ({ Logo: () => <span>HTWMWA</span> }));
vi.mock("@/lib/data", () => ({ db: { auth: { signIn: vi.fn(), requestPasswordReset: vi.fn() } } }));
import { Route } from "@/routes/admin/login";
afterEach(cleanup);
describe("admin login password visibility", () => {
  it("toggles only password visibility and retains forgot-password functionality", () => {
    const Login = Route.options.component as ComponentType;
    render(<Login />);
    const password = screen.getByLabelText("Password");
    fireEvent.change(password, { target: { value: "not-a-real-password" } });
    expect(password).toHaveAttribute("type", "password");
    fireEvent.click(screen.getByLabelText("Show password"));
    expect(password).toHaveAttribute("type", "text");
    expect(password).toHaveValue("not-a-real-password");
    fireEvent.click(screen.getByLabelText("Hide password"));
    expect(password).toHaveAttribute("type", "password");
    fireEvent.click(screen.getByText("Forgot password?"));
    expect(screen.getByText("Send Reset Link")).toBeInTheDocument();
  });
});
