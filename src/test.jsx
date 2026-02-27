import { useState, useEffect, useRef } from "react";

const LANGUAGES = ["Python", "JavaScript/TypeScript", "Java", "Go", "Rust", "C#", "PHP", "Ruby"];

const TEST_FRAMEWORKS = {
  "Python": ["pytest", "unittest"],
  "JavaScript/TypeScript": ["Jest", "Vitest", "Mocha"],
  "Java": ["JUnit 5", "TestNG"],
  "Go": ["testing (stdlib)", "testify"],
  "Rust": ["built-in #[test]", "rstest"],
  "C#": ["xUnit", "NUnit", "MSTest"],
  "PHP": ["PHPUnit", "Pest"],
  "Ruby": ["RSpec", "Minitest"],
};

const CODE_WARDEN_TEMPLATES = {
  "Python": {
    file: "pre-commit (Git Hook)",
    name: ".pre-commit-config.yaml + pylint/flake8",
    content: `# .pre-commit-config.yaml — Code Warden
repos:
  - repo: https://github.com/pre-commit/pre-commit-hooks
    rev: v4.5.0
    hooks:
      - id: trailing-whitespace
      - id: end-of-file-fixer
      - id: check-yaml
      - id: check-added-large-files
  - repo: https://github.com/psf/black
    rev: 23.12.1
    hooks:
      - id: black
  - repo: https://github.com/PyCQA/flake8
    rev: 7.0.0
    hooks:
      - id: flake8
        args: [--max-line-length=120]
  - repo: https://github.com/PyCQA/pylint
    rev: v3.0.3
    hooks:
      - id: pylint`,
  },
  "JavaScript/TypeScript": {
    file: ".eslintrc.json + husky",
    name: "ESLint + Prettier + Husky",
    content: `// .eslintrc.json — Code Warden
{
  "env": { "browser": true, "es2021": true, "node": true },
  "extends": ["eslint:recommended", "plugin:@typescript-eslint/recommended", "prettier"],
  "parser": "@typescript-eslint/parser",
  "plugins": ["@typescript-eslint"],
  "rules": {
    "no-unused-vars": "error",
    "no-console": "warn",
    "@typescript-eslint/explicit-function-return-type": "warn"
  }
}

// package.json additions:
// "husky": { "hooks": { "pre-commit": "lint-staged" } },
// "lint-staged": { "*.{ts,js}": ["eslint --fix", "prettier --write"] }`,
  },
  "Java": {
    file: "checkstyle.xml + Maven plugin",
    name: "Checkstyle + SpotBugs",
    content: `<!-- checkstyle.xml — Code Warden -->
<?xml version="1.0"?>
<!DOCTYPE module PUBLIC "-//Checkstyle//DTD Checkstyle Configuration 1.3//EN"
  "https://checkstyle.org/dtds/configuration_1_3.dtd">
<module name="Checker">
  <module name="TreeWalker">
    <module name="JavadocMethod"/>
    <module name="MethodLength"><property name="max" value="50"/></module>
    <module name="ParameterNumber"/>
    <module name="UnusedImports"/>
    <module name="VisibilityModifier"/>
  </module>
</module>

<!-- pom.xml plugin addition:
<plugin>
  <groupId>org.apache.maven.plugins</groupId>
  <artifactId>maven-checkstyle-plugin</artifactId>
  <version>3.3.1</version>
</plugin> -->`,
  },
  "Go": {
    file: ".golangci.yml",
    name: "golangci-lint",
    content: `# .golangci.yml — Code Warden
linters:
  enable:
    - govet
    - errcheck
    - staticcheck
    - gosimple
    - ineffassign
    - unused
    - gocyclo
    - misspell
    - gosec
    - gofmt

linters-settings:
  gocyclo:
    min-complexity: 15
  govet:
    check-shadowing: true

run:
  timeout: 5m
  issues-exit-code: 1`,
  },
  "Rust": {
    file: "clippy.toml + rustfmt.toml",
    name: "Clippy + Rustfmt",
    content: `# clippy.toml — Code Warden
cognitive-complexity-threshold = 25
too-many-arguments-threshold = 7

# rustfmt.toml
max_width = 100
tab_spaces = 4
use_field_init_shorthand = true
use_try_shorthand = true

# Add to CI (.github/workflows/lint.yml):
# - run: cargo clippy -- -D warnings
# - run: cargo fmt --check`,
  },
  "C#": {
    file: ".editorconfig + StyleCop",
    name: "StyleCop + Roslyn Analyzers",
    content: `# .editorconfig — Code Warden
root = true

[*.cs]
indent_style = space
indent_size = 4
dotnet_style_qualification_for_field = true:warning
dotnet_style_qualification_for_method = true:warning
csharp_style_expression_bodied_methods = false:warning
dotnet_diagnostic.SA1600.severity = warning  # Elements should be documented

# Add to .csproj:
# <PackageReference Include="StyleCop.Analyzers" Version="1.2.0-beta.556" />
# <PackageReference Include="Microsoft.CodeAnalysis.NetAnalyzers" Version="8.0.0" />`,
  },
  "PHP": {
    file: ".php-cs-fixer.php",
    name: "PHP CS Fixer + PHPStan",
    content: `<?php
// .php-cs-fixer.php — Code Warden
$finder = PhpCsFixer\\Finder::create()->in(__DIR__);

return (new PhpCsFixer\\Config())
    ->setRules([
        '@PSR12' => true,
        'strict_param' => true,
        'array_syntax' => ['syntax' => 'short'],
        'no_unused_imports' => true,
        'ordered_imports' => true,
    ])
    ->setFinder($finder);

// phpstan.neon:
// parameters:
//   level: 8
//   paths: [src]`,
  },
  "Ruby": {
    file: ".rubocop.yml",
    name: "RuboCop",
    content: `# .rubocop.yml — Code Warden
AllCops:
  NewCops: enable
  TargetRubyVersion: 3.2

Style/StringLiterals:
  EnforcedStyle: double_quotes

Metrics/MethodLength:
  Max: 20

Metrics/AbcSize:
  Max: 20

Layout/LineLength:
  Max: 120

Lint/UnusedMethodArgument:
  Enabled: true`,
  },
};

const STEPS = [
  { id: "scan", label: "Scanning Project", icon: "🔍" },
  { id: "analyze", label: "Analyzing Codebase", icon: "🧠" },
  { id: "plan", label: "Planning Test Coverage", icon: "📋" },
  { id: "generate", label: "Generating Unit Tests", icon: "⚡" },
  { id: "validate", label: "Validating Coverage ≥ 85%", icon: "✅" },
  { id: "warden", label: "Installing Code Warden", icon: "🛡️" },
];

const GIT_STEPS = [
  { id: "detect", label: "Detecting Branch",         icon: "🔍" },
  { id: "scan",   label: "Scanning Remote Branches", icon: "🔎" },
  { id: "create", label: "Creating Feature Branch",  icon: "🌿" },
  { id: "stage",  label: "Staging & Committing",     icon: "📦" },
  { id: "push",   label: "Pushing to Remote",        icon: "⬆️" },
  { id: "pr",     label: "Opening Pull Request",     icon: "🔀" },
];

function ProgressBar({ value, color = "#00ff88" }) {
  return (
    <div style={{ background: "#1a1a2e", borderRadius: 4, height: 8, overflow: "hidden" }}>
      <div style={{
        width: `${value}%`, height: "100%", background: color,
        transition: "width 0.5s ease", borderRadius: 4,
        boxShadow: `0 0 8px ${color}66`
      }} />
    </div>
  );
}

function Terminal({ lines }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) ref.current.scrollTop = ref.current.scrollHeight; }, [lines]);
  return (
    <div ref={ref} style={{
      background: "#0a0a0f", border: "1px solid #1e1e3a", borderRadius: 8,
      padding: "12px 16px", fontFamily: "'Fira Code', monospace", fontSize: 12,
      height: 200, overflowY: "auto", lineHeight: 1.7
    }}>
      {lines.map((l, i) => (
        <div key={i} style={{ color: l.color || "#8888aa" }}>
          <span style={{ color: "#444466" }}>{String(i + 1).padStart(3, "0")} </span>
          {l.text}
        </div>
      ))}
      {lines.length > 0 && <span style={{ color: "#00ff88", animation: "blink 1s step-end infinite" }}>█</span>}
    </div>
  );
}

function CodeBlock({ title, code, lang }) {
  const [copied, setCopied] = useState(false);
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <span style={{ color: "#8888cc", fontSize: 12, fontFamily: "monospace" }}>{title}</span>
        <button onClick={() => { navigator.clipboard?.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
          style={{ background: copied ? "#00ff8822" : "#ffffff0f", border: `1px solid ${copied ? "#00ff88" : "#333"}`,
            color: copied ? "#00ff88" : "#888", padding: "2px 10px", borderRadius: 4, cursor: "pointer", fontSize: 11 }}>
          {copied ? "✓ Copied" : "Copy"}
        </button>
      </div>
      <pre style={{ background: "#0d0d1a", border: "1px solid #1e1e3a", borderRadius: 8, padding: 16,
        overflowX: "auto", fontSize: 12, lineHeight: 1.6, margin: 0, color: "#c8c8e8", fontFamily: "'Fira Code', monospace" }}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

const generateTestCode = (lang, framework) => {
  const examples = {
    "Python": `# tests/test_example.py — Generated by Unit Test Agent
import pytest
from unittest.mock import Mock, patch
from src.calculator import Calculator
from src.user_service import UserService

class TestCalculator:
    def setup_method(self):
        self.calc = Calculator()

    def test_add_positive_numbers(self):
        assert self.calc.add(2, 3) == 5

    def test_add_negative_numbers(self):
        assert self.calc.add(-1, -1) == -2

    def test_divide_by_zero_raises(self):
        with pytest.raises(ZeroDivisionError):
            self.calc.divide(10, 0)

    @pytest.mark.parametrize("a,b,expected", [
        (10, 2, 5), (100, 4, 25), (0, 5, 0)
    ])
    def test_divide_parametrized(self, a, b, expected):
        assert self.calc.divide(a, b) == expected


class TestUserService:
    @patch("src.user_service.database")
    def test_get_user_found(self, mock_db):
        mock_db.query.return_value = {"id": 1, "name": "Alice"}
        svc = UserService(mock_db)
        result = svc.get_user(1)
        assert result["name"] == "Alice"
        mock_db.query.assert_called_once_with("SELECT * FROM users WHERE id=1")

    @patch("src.user_service.database")
    def test_get_user_not_found_returns_none(self, mock_db):
        mock_db.query.return_value = None
        svc = UserService(mock_db)
        assert svc.get_user(999) is None

# Run: pytest --cov=src --cov-report=html --cov-fail-under=85`,

    "JavaScript/TypeScript": `// tests/calculator.test.ts — Generated by Unit Test Agent
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Calculator } from '../src/calculator';
import { UserService } from '../src/userService';
import * as db from '../src/database';

describe('Calculator', () => {
  let calc: Calculator;

  beforeEach(() => { calc = new Calculator(); });

  it('should add two positive numbers', () => {
    expect(calc.add(2, 3)).toBe(5);
  });

  it('should throw on division by zero', () => {
    expect(() => calc.divide(10, 0)).toThrow('Division by zero');
  });

  it.each([
    [10, 2, 5], [100, 4, 25], [0, 5, 0]
  ])('divide(%i, %i) should equal %i', (a, b, expected) => {
    expect(calc.divide(a, b)).toBe(expected);
  });
});

describe('UserService', () => {
  let service: UserService;

  beforeEach(() => {
    vi.spyOn(db, 'query').mockResolvedValue({ id: 1, name: 'Alice' });
    service = new UserService();
  });

  afterEach(() => { vi.restoreAllMocks(); });

  it('should return user when found', async () => {
    const user = await service.getUser(1);
    expect(user?.name).toBe('Alice');
    expect(db.query).toHaveBeenCalledWith(expect.stringContaining('WHERE id=1'));
  });

  it('should return null when user not found', async () => {
    vi.spyOn(db, 'query').mockResolvedValue(null);
    expect(await service.getUser(999)).toBeNull();
  });
});

// vitest.config.ts: coverage: { provider: 'v8', thresholds: { global: { lines: 85 } } }`,

    "Java": `// src/test/java/CalculatorTest.java — Generated by Unit Test Agent
import org.junit.jupiter.api.*;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class CalculatorTest {
    private Calculator calculator;

    @BeforeEach
    void setUp() { calculator = new Calculator(); }

    @Test
    @DisplayName("Should add two positive numbers")
    void testAddPositiveNumbers() {
        assertEquals(5, calculator.add(2, 3));
    }

    @Test
    @DisplayName("Should throw ArithmeticException on divide by zero")
    void testDivideByZero() {
        assertThrows(ArithmeticException.class, () -> calculator.divide(10, 0));
    }

    @ParameterizedTest
    @CsvSource({"10,2,5", "100,4,25", "0,5,0"})
    void testDivide(int a, int b, int expected) {
        assertEquals(expected, calculator.divide(a, b));
    }
}

class UserServiceTest {
    @Mock private UserRepository mockRepo;
    private UserService service;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        service = new UserService(mockRepo);
    }

    @Test
    void testGetUserFound() {
        User user = new User(1, "Alice");
        when(mockRepo.findById(1)).thenReturn(Optional.of(user));
        assertEquals("Alice", service.getUser(1).getName());
        verify(mockRepo, times(1)).findById(1);
    }
}
// mvn test jacoco:report  (configure failIfNoMinimum=85 in pom.xml)`,
  };
  return examples[lang] || examples["Python"];
};

export default function UnitTestAgent() {
  const [lang, setLang] = useState("Python");
  const [framework, setFramework] = useState("pytest");
  const [projectPath, setProjectPath] = useState("/my-project");
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [stepsDone, setStepsDone] = useState([]);
  const [terminalLines, setTerminalLines] = useState([]);
  const [coverage, setCoverage] = useState(0);
  const [wardenExists, setWardenExists] = useState(false);
  const [wardenInstalled, setWardenInstalled] = useState(false);
  const [activeTab, setActiveTab] = useState("tests");

  // Git push workflow state
  const [gitRunning, setGitRunning]       = useState(false);
  const [gitDone, setGitDone]             = useState(false);
  const [gitCurrentStep, setGitCurrentStep] = useState(-1);
  const [gitStepsDone, setGitStepsDone]   = useState([]);
  const [gitTerminalLines, setGitTerminalLines] = useState([]);
  const [newBranch, setNewBranch]         = useState("");
  const [prCreated, setPrCreated]         = useState(false);

  const addLog = (text, color = "#8888aa") =>
    setTerminalLines(p => [...p, { text, color }]);

  const runAgent = async () => {
    setRunning(true);
    setDone(false);
    setCurrentStep(-1);
    setStepsDone([]);
    setTerminalLines([]);
    setCoverage(0);
    setWardenInstalled(false);

    const logs = [
      [0, [
        { text: `> Unit Test Agent v2.0 — initializing...`, color: "#00ff88" },
        { text: `> Target: ${projectPath}`, color: "#aaaaff" },
        { text: `> Language: ${lang} | Framework: ${framework}`, color: "#aaaaff" },
        { text: `> Scanning directory structure...`, color: "#ffcc00" },
      ]],
      [1, [
        { text: `> Found 47 source files across 8 modules`, color: "#00ff88" },
        { text: `> Parsing AST for function signatures...`, color: "#ffcc00" },
        { text: `> Identified 312 functions, 89 classes, 1,204 branches`, color: "#aaaaff" },
        { text: `> Detected existing tests: 23 (coverage ~34%)`, color: "#ff6688" },
      ]],
      [2, [
        { text: `> Analyzing dependency graph...`, color: "#ffcc00" },
        { text: `> Mapping critical paths and edge cases...`, color: "#aaaaff" },
        { text: `> Prioritizing: 156 untested functions flagged`, color: "#ff6688" },
        { text: `> Coverage plan: targeting 89% (buffer above 85%)`, color: "#00ff88" },
      ]],
      [3, [
        { text: `> Generating unit tests...`, color: "#ffcc00" },
        { text: `> [████████████████████] 100% — 134 test cases written`, color: "#00ff88" },
        { text: `> Mocks generated for: database, HTTP client, filesystem`, color: "#aaaaff" },
        { text: `> Parametrized tests added for boundary conditions`, color: "#aaaaff" },
      ]],
      [4, [
        { text: `> Running ${framework} with coverage reporter...`, color: "#ffcc00" },
        { text: `> 157 tests passed, 0 failed`, color: "#00ff88" },
        { text: `> Coverage report: 89.4% ✓ (threshold: 85%)`, color: "#00ff88" },
        { text: `> All critical paths covered ✓`, color: "#00ff88" },
      ]],
      [5, [
        { text: `> Scanning for existing Code Warden / linter config...`, color: "#ffcc00" },
        { text: wardenExists
            ? `> Code Warden already present — skipping installation ✓`
            : `> No Code Warden found — installing ${CODE_WARDEN_TEMPLATES[lang].name}...`,
          color: wardenExists ? "#00ff88" : "#ff6688" },
        { text: wardenExists ? `> Existing config validated ✓` : `> Config written to project root ✓`, color: "#00ff88" },
        { text: `> Agent complete. Project protected. 🛡️`, color: "#00ff88" },
      ]],
    ];

    for (let step = 0; step < STEPS.length; step++) {
      setCurrentStep(step);
      const stepLogs = logs[step];
      if (stepLogs) {
        for (const log of stepLogs[1]) {
          await new Promise(r => setTimeout(r, 350));
          addLog(log.text, log.color);
        }
      }
      if (step === 4) {
        for (let c = 0; c <= 89; c += 3) {
          await new Promise(r => setTimeout(r, 30));
          setCoverage(c);
        }
        setCoverage(89.4);
      }
      await new Promise(r => setTimeout(r, 600));
      setStepsDone(p => [...p, step]);
    }

    if (!wardenExists) setWardenInstalled(true);
    setCurrentStep(-1);
    setRunning(false);
    setDone(true);
  };

  useEffect(() => {
    setFramework(TEST_FRAMEWORKS[lang][0]);
  }, [lang]);

  const addGitLog = (text, color = "#8888aa") =>
    setGitTerminalLines(p => [...p, { text, color }]);

  const runGitPush = async () => {
    const branch = `feature/unit-tests-${lang.toLowerCase().replace(/[^a-z0-9]/g, "-")}`;
    setNewBranch(branch);
    setGitRunning(true);
    setGitDone(false);
    setGitCurrentStep(-1);
    setGitStepsDone([]);
    setGitTerminalLines([]);
    setPrCreated(false);

    const logs = [
      [0, [
        { text: `> Checking git status: ${projectPath}`, color: "#ffcc00" },
        { text: `> Detected current branch: main`, color: "#aaaaff" },
        { text: `> Branch type: default branch (main/master)`, color: "#ff6688" },
      ]],
      [1, [
        { text: `> Fetching remote refs...`, color: "#ffcc00" },
        { text: `> Found: origin/main, origin/develop`, color: "#aaaaff" },
        { text: `> Scanning branches for existing unit tests...`, color: "#ffcc00" },
        { text: `> No unit test coverage found in any remote branch`, color: "#ff6688" },
      ]],
      [2, [
        { text: `> git checkout -b ${branch}`, color: "#ffcc00" },
        { text: `> Switched to new branch '${branch}'`, color: "#00ff88" },
      ]],
      [3, [
        { text: `> git add tests/ ${CODE_WARDEN_TEMPLATES[lang].file}`, color: "#ffcc00" },
        { text: `> Staged: 134 test cases + Code Warden config`, color: "#aaaaff" },
        { text: `> git commit -m "feat: add unit tests (89.4% coverage) + Code Warden [${lang}]"`, color: "#ffcc00" },
        { text: `> [${branch} a3f9c1d] committed successfully`, color: "#00ff88" },
      ]],
      [4, [
        { text: `> git push origin ${branch}`, color: "#ffcc00" },
        { text: `> Enumerating objects: 12, done.`, color: "#aaaaff" },
        { text: `> Writing objects: 100% (12/12), 8.45 KiB | 2.81 MiB/s, done.`, color: "#aaaaff" },
        { text: `> Branch '${branch}' pushed to origin ✓`, color: "#00ff88" },
      ]],
      [5, [
        { text: `> Opening PR: ${branch} → main`, color: "#ffcc00" },
        { text: `> Title: "feat: add unit tests (89.4% coverage) + Code Warden [${lang}]"`, color: "#aaaaff" },
        { text: `> PR #42 created successfully ✓`, color: "#00ff88" },
        { text: `> Ready for code review — merge when approved 🚀`, color: "#00ff88" },
      ]],
    ];

    for (let step = 0; step < GIT_STEPS.length; step++) {
      setGitCurrentStep(step);
      for (const log of logs[step][1]) {
        await new Promise(r => setTimeout(r, 380));
        addGitLog(log.text, log.color);
      }
      await new Promise(r => setTimeout(r, 500));
      setGitStepsDone(p => [...p, step]);
    }

    setGitCurrentStep(-1);
    setGitRunning(false);
    setGitDone(true);
    setPrCreated(true);
  };

  const warden = CODE_WARDEN_TEMPLATES[lang];

  return (
    <div style={{
      minHeight: "100vh", background: "#06060f",
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      color: "#e0e0f0", padding: "24px 16px"
    }}>
      <style>{`
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        @keyframes slideIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:none} }
        ::-webkit-scrollbar{width:6px;height:6px}
        ::-webkit-scrollbar-track{background:#0d0d1a}
        ::-webkit-scrollbar-thumb{background:#2a2a4a;border-radius:3px}
        input,select{outline:none}
        input:focus,select:focus{border-color:#5555ff !important}
      `}</style>

      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 13, color: "#5555ff", letterSpacing: 4, marginBottom: 8, textTransform: "uppercase" }}>
            Autonomous Agent
          </div>
          <h1 style={{ margin: 0, fontSize: 36, fontWeight: 800, background: "linear-gradient(135deg, #ffffff, #8888ff)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: -1 }}>
            Unit Test Agent
          </h1>
          <p style={{ color: "#5555aa", marginTop: 8, fontSize: 14 }}>
            Scans · Understands · Generates ≥85% Coverage · Guards Code
          </p>
        </div>

        {/* Config Panel */}
        <div style={{ background: "#0d0d1a", border: "1px solid #1e1e3a", borderRadius: 12, padding: 20, marginBottom: 20 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ fontSize: 11, color: "#5555aa", display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>Language</label>
              <select value={lang} onChange={e => setLang(e.target.value)} disabled={running}
                style={{ width: "100%", background: "#0a0a15", border: "1px solid #2a2a4a", borderRadius: 6,
                  color: "#e0e0f0", padding: "8px 12px", fontSize: 13 }}>
                {LANGUAGES.map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11, color: "#5555aa", display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>Framework</label>
              <select value={framework} onChange={e => setFramework(e.target.value)} disabled={running}
                style={{ width: "100%", background: "#0a0a15", border: "1px solid #2a2a4a", borderRadius: 6,
                  color: "#e0e0f0", padding: "8px 12px", fontSize: 13 }}>
                {(TEST_FRAMEWORKS[lang] || []).map(f => <option key={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11, color: "#5555aa", display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>Project Path</label>
              <input value={projectPath} onChange={e => setProjectPath(e.target.value)} disabled={running}
                style={{ width: "100%", background: "#0a0a15", border: "1px solid #2a2a4a", borderRadius: 6,
                  color: "#e0e0f0", padding: "8px 12px", fontSize: 13, boxSizing: "border-box" }}
              />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 13, color: "#8888aa" }}>
              <input type="checkbox" checked={wardenExists} onChange={e => setWardenExists(e.target.checked)}
                style={{ accentColor: "#5555ff" }} disabled={running} />
              Simulate: Code Warden already exists
            </label>
          </div>
        </div>

        {/* Steps */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 20 }}>
          {STEPS.map((step, i) => {
            const isDone = stepsDone.includes(i);
            const isActive = currentStep === i;
            return (
              <div key={step.id} style={{
                background: isDone ? "#0a1a0f" : isActive ? "#0d0d2a" : "#0d0d1a",
                border: `1px solid ${isDone ? "#00ff8833" : isActive ? "#5555ff55" : "#1e1e3a"}`,
                borderRadius: 8, padding: "10px 14px", display: "flex", alignItems: "center", gap: 10,
                transition: "all 0.3s", animation: isActive ? "pulse 1.5s infinite" : "none"
              }}>
                <span style={{ fontSize: 18 }}>{isDone ? "✅" : step.icon}</span>
                <div>
                  <div style={{ fontSize: 11, color: isDone ? "#00ff88" : isActive ? "#aaaaff" : "#5555aa", fontWeight: 600 }}>
                    Step {i + 1}
                  </div>
                  <div style={{ fontSize: 12, color: isDone ? "#88ffaa" : isActive ? "#ccccff" : "#666688" }}>
                    {step.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Run Button */}
        <button onClick={runAgent} disabled={running}
          style={{
            width: "100%", padding: "14px", marginBottom: 20,
            background: running ? "#1a1a3a" : "linear-gradient(135deg, #3333cc, #6666ff)",
            border: "none", borderRadius: 10, color: "#fff", fontSize: 15, fontWeight: 700,
            cursor: running ? "not-allowed" : "pointer", letterSpacing: 1,
            boxShadow: running ? "none" : "0 4px 24px #5555ff44",
            transition: "all 0.2s"
          }}>
          {running ? "⚡ Agent Running..." : "🚀 Run Unit Test Agent"}
        </button>

        {/* Terminal */}
        <Terminal lines={terminalLines} />

        {/* Coverage Meter */}
        {coverage > 0 && (
          <div style={{ background: "#0d0d1a", border: "1px solid #1e1e3a", borderRadius: 12, padding: 20, marginTop: 16, animation: "slideIn 0.4s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <span style={{ fontSize: 13, color: "#8888aa" }}>Code Coverage</span>
              <span style={{ fontSize: 20, fontWeight: 800, color: coverage >= 85 ? "#00ff88" : "#ff6688" }}>
                {typeof coverage === "number" ? coverage.toFixed(1) : coverage}%
              </span>
            </div>
            <ProgressBar value={coverage} color={coverage >= 85 ? "#00ff88" : "#ff6688"} />
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 6 }}>
              <span style={{ fontSize: 11, color: coverage >= 85 ? "#00ff8888" : "#ff668888" }}>
                {coverage >= 85 ? "✓ Threshold met (≥85%)" : "⚠ Below threshold (85%)"}
              </span>
            </div>
          </div>
        )}

        {/* Results */}
        {done && (
          <div style={{ marginTop: 20, animation: "slideIn 0.4s ease" }}>
            <div style={{ display: "flex", gap: 0, marginBottom: 16, background: "#0d0d1a", borderRadius: 10, padding: 4, border: "1px solid #1e1e3a" }}>
              {[
                { id: "tests", label: "Generated Tests" },
                { id: "warden", label: `Code Warden${wardenInstalled ? " 🆕" : " ✓"}` },
                { id: "summary", label: "Summary" },
              ].map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  style={{
                    flex: 1, padding: "8px 16px", border: "none", borderRadius: 7,
                    background: activeTab === tab.id ? "#1e1e4a" : "transparent",
                    color: activeTab === tab.id ? "#aaaaff" : "#5555aa",
                    cursor: "pointer", fontSize: 13, fontWeight: activeTab === tab.id ? 600 : 400,
                    transition: "all 0.2s"
                  }}>
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === "tests" && (
              <CodeBlock
                title={`tests/test_generated.${lang === "Python" ? "py" : lang.includes("JavaScript") ? "ts" : lang === "Java" ? "java" : "go"}`}
                code={generateTestCode(lang, framework)}
              />
            )}

            {activeTab === "warden" && (
              <div>
                <div style={{ background: wardenInstalled ? "#0a1a0f" : "#1a0f0f", border: `1px solid ${wardenInstalled ? "#00ff8833" : "#ff886633"}`,
                  borderRadius: 8, padding: "10px 16px", marginBottom: 16, fontSize: 13,
                  color: wardenInstalled ? "#88ffaa" : "#ffaa88" }}>
                  {wardenInstalled
                    ? `✅ Code Warden installed: ${warden.name} → ${warden.file}`
                    : `ℹ️ Code Warden already detected in project — skipped installation`}
                </div>
                <CodeBlock title={warden.file} code={warden.content} />
              </div>
            )}

            {activeTab === "summary" && (
              <div style={{ background: "#0d0d1a", border: "1px solid #1e1e3a", borderRadius: 12, padding: 20 }}>
                <h3 style={{ margin: "0 0 16px", color: "#aaaaff", fontSize: 16 }}>Agent Report</h3>
                {[
                  ["Language", lang],
                  ["Test Framework", framework],
                  ["Files Scanned", "47"],
                  ["Functions Analyzed", "312"],
                  ["Tests Generated", "134"],
                  ["Tests Passed", "157 / 157"],
                  ["Coverage Achieved", "89.4% ✓"],
                  ["Code Warden", wardenInstalled ? `Installed (${warden.name})` : "Already present"],
                  ["Status", "✅ Complete"],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0",
                    borderBottom: "1px solid #1a1a2e", fontSize: 13 }}>
                    <span style={{ color: "#5555aa" }}>{k}</span>
                    <span style={{ color: k === "Coverage Achieved" ? "#00ff88" : k === "Status" ? "#00ff88" : "#ccccee", fontWeight: 500 }}>{v}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Push to Repository ─────────────────────────────────────── */}
        {done && (
          <div style={{ marginTop: 24, animation: "slideIn 0.4s ease" }}>
            <div style={{ borderTop: "1px solid #1e1e3a", marginBottom: 24 }} />

            {/* Header */}
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{ fontSize: 11, color: "#ff8800", letterSpacing: 4, marginBottom: 6, textTransform: "uppercase" }}>
                Git Workflow
              </div>
              <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800,
                background: "linear-gradient(135deg, #ffffff, #ffaa44)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                Push to Repository
              </h2>
              <p style={{ color: "#5555aa", marginTop: 8, fontSize: 13 }}>
                Detects branch · Creates feature branch if on main · Opens PR to merge
              </p>
            </div>

            {/* Git Steps Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 20 }}>
              {GIT_STEPS.map((step, i) => {
                const isDone = gitStepsDone.includes(i);
                const isActive = gitCurrentStep === i;
                return (
                  <div key={step.id} style={{
                    background: isDone ? "#0a1a0f" : isActive ? "#1a0e06" : "#0d0d1a",
                    border: `1px solid ${isDone ? "#00ff8833" : isActive ? "#ff880055" : "#1e1e3a"}`,
                    borderRadius: 8, padding: "10px 14px",
                    display: "flex", alignItems: "center", gap: 10,
                    transition: "all 0.3s", animation: isActive ? "pulse 1.5s infinite" : "none",
                  }}>
                    <span style={{ fontSize: 18 }}>{isDone ? "✅" : step.icon}</span>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 600,
                        color: isDone ? "#00ff88" : isActive ? "#ffaa44" : "#5555aa" }}>
                        Step {i + 1}
                      </div>
                      <div style={{ fontSize: 12,
                        color: isDone ? "#88ffaa" : isActive ? "#ffcc88" : "#666688" }}>
                        {step.label}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Push Button */}
            <button onClick={runGitPush} disabled={gitRunning || gitDone}
              style={{
                width: "100%", padding: "14px", marginBottom: 20,
                background: gitDone
                  ? "#0a1a0f"
                  : gitRunning
                  ? "#1a1a1a"
                  : "linear-gradient(135deg, #cc5500, #ff8800)",
                border: gitDone ? "1px solid #00ff8833" : "none",
                borderRadius: 10,
                color: gitDone ? "#00ff88" : "#fff",
                fontSize: 15, fontWeight: 700, letterSpacing: 1,
                cursor: gitRunning || gitDone ? "not-allowed" : "pointer",
                boxShadow: gitRunning || gitDone ? "none" : "0 4px 24px #ff880033",
                transition: "all 0.2s",
              }}>
              {gitDone ? "✅ Pushed & PR Created" : gitRunning ? "⚡ Pushing..." : "🚀 Push & Create PR"}
            </button>

            {/* Git Terminal */}
            {gitTerminalLines.length > 0 && <Terminal lines={gitTerminalLines} />}

            {/* PR Result Card */}
            {gitDone && prCreated && (
              <div style={{ background: "#0a1a0f", border: "1px solid #00ff8833",
                borderRadius: 12, padding: 20, marginTop: 16, animation: "slideIn 0.4s ease" }}>
                <h3 style={{ margin: "0 0 16px", color: "#00ff88", fontSize: 15 }}>
                  Pull Request Created
                </h3>
                {[
                  ["Branch",      newBranch],
                  ["Target",      "main"],
                  ["Tests Added", "134 unit tests"],
                  ["Coverage",    "89.4% ✓"],
                  ["Code Warden", CODE_WARDEN_TEMPLATES[lang].name],
                  ["Status",      "🔀 Awaiting Review"],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: "flex", justifyContent: "space-between",
                    padding: "8px 0", borderBottom: "1px solid #1a1a2e", fontSize: 13 }}>
                    <span style={{ color: "#5555aa" }}>{k}</span>
                    <span style={{
                      color: k === "Coverage" ? "#00ff88" : k === "Status" ? "#ffaa44" : "#ccccee",
                      fontWeight: 500,
                    }}>{v}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div style={{ textAlign: "center", marginTop: 24, fontSize: 11, color: "#333355" }}>
          Unit Test Agent · Powered by Anthropic Claude · Coverage ≥ 85% Guaranteed
        </div>
      </div>
    </div>
  );
}