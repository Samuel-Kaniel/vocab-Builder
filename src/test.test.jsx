import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import "@testing-library/jest-dom";
import UnitTestAgent from "./test";

// ─── Constants mirrored for assertions ────────────────────────────────────────
const LANGUAGES = [
  "Python",
  "JavaScript/TypeScript",
  "Java",
  "Go",
  "Rust",
  "C#",
  "PHP",
  "Ruby",
];

const FRAMEWORK_MAP = {
  Python: "pytest",
  "JavaScript/TypeScript": "Jest",
  Java: "JUnit 5",
  Go: "testing (stdlib)",
  Rust: "built-in #[test]",
  "C#": "xUnit",
  PHP: "PHPUnit",
  Ruby: "RSpec",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getLangSelect() {
  return screen.getAllByRole("combobox")[0];
}

function getFrameworkSelect() {
  return screen.getAllByRole("combobox")[1];
}

function getRunButton() {
  return screen.getByRole("button", { name: /run unit test agent/i });
}

// ─── Suite ────────────────────────────────────────────────────────────────────
describe("UnitTestAgent — render", () => {
  it("renders the page heading", () => {
    render(<UnitTestAgent />);
    expect(
      screen.getByRole("heading", { name: /unit test agent/i })
    ).toBeInTheDocument();
  });

  it("renders all 6 pipeline steps", () => {
    render(<UnitTestAgent />);
    expect(screen.getByText("Scanning Project")).toBeInTheDocument();
    expect(screen.getByText("Analyzing Codebase")).toBeInTheDocument();
    expect(screen.getByText("Planning Test Coverage")).toBeInTheDocument();
    expect(screen.getByText("Generating Unit Tests")).toBeInTheDocument();
    expect(screen.getByText(/Validating Coverage/)).toBeInTheDocument();
    expect(screen.getByText("Installing Code Warden")).toBeInTheDocument();
  });

  it("renders the run button in initial state", () => {
    render(<UnitTestAgent />);
    const btn = getRunButton();
    expect(btn).toBeInTheDocument();
    expect(btn).not.toBeDisabled();
  });

  it("renders the terminal area (empty on load)", () => {
    render(<UnitTestAgent />);
    // terminal container is present but no log lines yet
    const terminal = document.querySelector(
      "[style*='background: rgb(10, 10, 15)']"
    );
    expect(terminal).toBeInTheDocument();
  });
});

describe("UnitTestAgent — language & framework selectors", () => {
  it("defaults to Python language", () => {
    render(<UnitTestAgent />);
    expect(getLangSelect().value).toBe("Python");
  });

  it("lists all 8 supported languages", () => {
    render(<UnitTestAgent />);
    const options = Array.from(getLangSelect().querySelectorAll("option")).map(
      (o) => o.value
    );
    expect(options).toEqual(LANGUAGES);
  });

  it.each(Object.entries(FRAMEWORK_MAP))(
    "selecting %s sets default framework to %s",
    (lang, expectedFramework) => {
      render(<UnitTestAgent />);
      fireEvent.change(getLangSelect(), { target: { value: lang } });
      expect(getFrameworkSelect().value).toBe(expectedFramework);
    }
  );

  it("allows changing the framework within the same language", () => {
    render(<UnitTestAgent />);
    fireEvent.change(getLangSelect(), {
      target: { value: "JavaScript/TypeScript" },
    });
    fireEvent.change(getFrameworkSelect(), { target: { value: "Vitest" } });
    expect(getFrameworkSelect().value).toBe("Vitest");
  });
});

describe("UnitTestAgent — project path input", () => {
  it("has a default project path", () => {
    render(<UnitTestAgent />);
    const input = screen.getByRole("textbox");
    expect(input.value).toBe("/my-project");
  });

  it("updates project path on change", () => {
    render(<UnitTestAgent />);
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "/workspace/myapp" } });
    expect(input.value).toBe("/workspace/myapp");
  });
});

describe("UnitTestAgent — Code Warden checkbox", () => {
  it("is unchecked by default (warden not yet present)", () => {
    render(<UnitTestAgent />);
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).not.toBeChecked();
  });

  it("can be toggled on to simulate warden already exists", () => {
    render(<UnitTestAgent />);
    const checkbox = screen.getByRole("checkbox");
    fireEvent.click(checkbox);
    expect(checkbox).toBeChecked();
  });
});

describe("UnitTestAgent — running state", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("disables the run button while agent is running", async () => {
    render(<UnitTestAgent />);
    await act(async () => {
      fireEvent.click(getRunButton());
    });
    expect(
      screen.getByRole("button", { name: /agent running/i })
    ).toBeDisabled();
  });

  it("disables all selectors while agent is running", async () => {
    render(<UnitTestAgent />);
    await act(async () => {
      fireEvent.click(getRunButton());
    });
    expect(getLangSelect()).toBeDisabled();
    expect(getFrameworkSelect()).toBeDisabled();
    expect(screen.getByRole("textbox")).toBeDisabled();
    expect(screen.getByRole("checkbox")).toBeDisabled();
  });

  it("changes button label to 'Agent Running…' during run", async () => {
    render(<UnitTestAgent />);
    await act(async () => {
      fireEvent.click(getRunButton());
    });
    expect(screen.getByText(/Agent Running/i)).toBeInTheDocument();
  });
});

describe("UnitTestAgent — completed state", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  async function runToCompletion(renderResult) {
    const btn = renderResult
      ? renderResult.getByRole("button", { name: /run unit test agent/i })
      : getRunButton();
    await act(async () => {
      fireEvent.click(btn);
      // Advance through all async delays in the agent loop
      await vi.runAllTimersAsync();
    });
  }

  it("shows results tabs after completion", async () => {
    render(<UnitTestAgent />);
    await runToCompletion();
    expect(screen.getByText("Generated Tests")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Code Warden/ })).toBeInTheDocument();
    expect(screen.getByText("Summary")).toBeInTheDocument();
  });

  it("shows the coverage meter after completion", async () => {
    render(<UnitTestAgent />);
    await runToCompletion();
    expect(screen.getByText(/Code Coverage/i)).toBeInTheDocument();
    expect(screen.getByText("89.4%")).toBeInTheDocument();
  });

  it("shows 'Threshold met' badge when coverage ≥ 85%", async () => {
    render(<UnitTestAgent />);
    await runToCompletion();
    expect(screen.getByText(/Threshold met/i)).toBeInTheDocument();
  });

  it("re-enables the run button after completion", async () => {
    render(<UnitTestAgent />);
    await runToCompletion();
    expect(getRunButton()).not.toBeDisabled();
  });

  it("shows the agent summary report", async () => {
    render(<UnitTestAgent />);
    await runToCompletion();
    fireEvent.click(screen.getByText("Summary"));
    expect(screen.getByText("Agent Report")).toBeInTheDocument();
    expect(screen.getByText("89.4% ✓")).toBeInTheDocument();
    expect(screen.getByText("✅ Complete")).toBeInTheDocument();
  });
});

describe("UnitTestAgent — Copy button in CodeBlock", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    navigator.clipboard.writeText = vi.fn().mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows '✓ Copied' feedback after clicking Copy", async () => {
    render(<UnitTestAgent />);
    await act(async () => {
      fireEvent.click(getRunButton());
      await vi.runAllTimersAsync();
    });
    // Results are visible — click the Copy button in the Generated Tests tab
    const copyBtns = screen.getAllByText("Copy");
    await act(async () => {
      fireEvent.click(copyBtns[0]);
    });
    expect(navigator.clipboard.writeText).toHaveBeenCalled();
    expect(screen.getByText("✓ Copied")).toBeInTheDocument();
  });
});
