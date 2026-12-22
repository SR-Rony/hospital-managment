import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Inbox } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";

describe("<EmptyState />", () => {
  it("renders title and description", () => {
    render(
      <EmptyState icon={Inbox} title="No patients yet" description="Add your first patient." />,
    );
    expect(screen.getByText("No patients yet")).toBeInTheDocument();
    expect(screen.getByText("Add your first patient.")).toBeInTheDocument();
  });

  it("renders an action when provided", () => {
    render(<EmptyState title="No results" action={<button>Add new</button>} />);
    expect(screen.getByRole("button", { name: "Add new" })).toBeInTheDocument();
  });
});

describe("<ErrorState />", () => {
  it("exposes an alert role for screen readers", () => {
    render(<ErrorState title="Couldn't load data" />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("calls onRetry when the retry button is clicked", () => {
    const onRetry = vi.fn();
    render(<ErrorState title="Failed" retryLabel="Try again" onRetry={onRetry} />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("does not render a retry button when onRetry is not provided", () => {
    render(<ErrorState title="Failed" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
