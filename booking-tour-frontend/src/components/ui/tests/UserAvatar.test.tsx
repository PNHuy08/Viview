import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import UserAvatar from "../UserAvatar";

describe("UserAvatar", () => {
  it("shows the picture with the user's name as alt text", () => {
    render(<UserAvatar name="Hào" picture="https://cdn.example.com/a.png" />);
    expect(screen.getByRole("img")).toHaveAttribute("src", "https://cdn.example.com/a.png");
    expect(screen.getByRole("img")).toHaveAttribute("alt", "Hào");
  });

  it.each([
    ["Nguyễn Văn Hào", "VH"],
    ["Huy", "H"],
    ["", "U"],
    [null, "U"],
  ])("shows initials for name %j when there is no picture", (name, initials) => {
    render(<UserAvatar name={name} picture={null} />);
    expect(screen.getByText(initials)).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("falls back to initials when the image fails to load", () => {
    render(<UserAvatar name="Nguyễn Văn Hào" picture="https://cdn.example.com/broken.png" />);
    fireEvent.error(screen.getByRole("img"));
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText("VH")).toBeInTheDocument();
  });

  it("tries the new picture after a failed one is replaced", () => {
    const { rerender } = render(<UserAvatar name="Hào" picture="https://cdn.example.com/broken.png" />);
    fireEvent.error(screen.getByRole("img"));
    rerender(<UserAvatar name="Hào" picture="https://cdn.example.com/new.png" />);
    expect(screen.getByRole("img")).toHaveAttribute("src", "https://cdn.example.com/new.png");
  });

  it("applies the requested size", () => {
    render(<UserAvatar name="Nguyễn Văn Hào" size={64} />);
    expect(screen.getByText("VH")).toHaveStyle({ width: "64px", height: "64px" });
  });
});
