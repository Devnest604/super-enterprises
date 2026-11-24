import AdminShell from "./AdminShell";

// The admin area renders on the client behind a login, so there is no static
// shell to validate for instant navigation (see Next docs: instant-navigation#opting-out).
export const instant = false;

export const metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false } };

export default function Layout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
