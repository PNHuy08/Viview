import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Modal from "../Modal";

function renderModal(open = true) {
  const onClose = vi.fn();
  const view = render(
    <Modal open={open} title="Đổi mật khẩu" onClose={onClose}>
      <p>Nội dung</p>
    </Modal>,
  );
  return { onClose, ...view };
}

describe("Modal", () => {
  it("renders nothing when closed", () => {
    renderModal(false);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders an accessible dialog with its title and children", () => {
    renderModal();
    expect(screen.getByRole("dialog", { name: "Đổi mật khẩu" })).toHaveAttribute("aria-modal", "true");
    expect(screen.getByText("Nội dung")).toBeInTheDocument();
  });

  it("closes on Escape", async () => {
    const { onClose } = renderModal();
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes from the X button", async () => {
    const { onClose } = renderModal();
    await userEvent.click(screen.getByRole("button", { name: "Đóng" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes on a backdrop click but not on a click inside the panel", async () => {
    const { onClose } = renderModal();
    await userEvent.click(screen.getByText("Nội dung"));
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("dialog").parentElement as HTMLElement);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("locks page scroll while open and restores it afterwards", () => {
    const { unmount } = renderModal();
    expect(document.body.style.overflow).toBe("hidden");
    unmount();
    expect(document.body.style.overflow).toBe("");
  });
});
