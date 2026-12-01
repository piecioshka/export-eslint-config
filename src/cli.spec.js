"use strict";

var path = require("path");
var fs = require("fs");
var childProcess = require("child_process");

var CLI_PATH = path.resolve(__dirname, "..", "bin", "cli.js");
var PKG = require("../package.json");
var SANDBOX_ROOT = path.resolve(__dirname, "..", "tmp", "cli-spec");

function run(args, cwd) {
    var result = childProcess.spawnSync(process.execPath, [CLI_PATH].concat(args), {
        cwd: cwd,
        encoding: "utf8"
    });
    return { code: result.status, stdout: result.stdout, stderr: result.stderr };
}

function createSandbox() {
    fs.mkdirSync(SANDBOX_ROOT, { recursive: true });
    return fs.mkdtempSync(path.join(SANDBOX_ROOT, "case-"));
}

function installFakeConfig(cwd, suffix, config) {
    var dir = path.join(cwd, "node_modules", "eslint-config-" + suffix);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
        path.join(dir, "index.js"),
        "module.exports = " + JSON.stringify(config) + ";\n"
    );
}

describe("CLI", function () {
    var cwd;

    beforeEach(function () {
        cwd = createSandbox();
    });

    afterEach(function () {
        fs.rmSync(cwd, { recursive: true, force: true });
    });

    ["--help", "-h"].forEach(function (flag) {
        it("should print help and exit 0 for " + flag, function () {
            var result = run([flag], cwd);
            expect(result.code).toBe(0);
            expect(result.stdout).toContain("Usage:");
            expect(result.stderr).toBe("");
        });
    });

    ["--version", "-v"].forEach(function (flag) {
        it("should print version and exit 0 for " + flag, function () {
            var result = run([flag], cwd);
            expect(result.code).toBe(0);
            expect(result.stdout.trim()).toBe(PKG.version);
        });
    });

    it("should print help to stderr and exit 2 without arguments", function () {
        var result = run([], cwd);
        expect(result.code).toBe(2);
        expect(result.stdout).toBe("");
        expect(result.stderr).toContain("Usage:");
    });

    it("should exit 2 on unknown option", function () {
        var result = run(["--nope"], cwd);
        expect(result.code).toBe(2);
        expect(result.stderr).toContain("--nope");
    });

    it("should exit 1 without stack trace when package is missing", function () {
        var result = run(["missing"], cwd);
        expect(result.code).toBe(1);
        expect(result.stderr).toContain("eslint-config-missing");
        expect(result.stderr).not.toMatch(/\n\s+at /);
        expect(result.stderr).not.toContain("ERR_");
        expect(result.stderr.trim().split("\n").length).toBeLessThanOrEqual(2);
        expect(fs.existsSync(path.join(cwd, ".eslintrc"))).toBe(false);
    });

    it("should write .eslintrc as valid JSON", function () {
        var config = { rules: { semi: ["error", "always"] } };
        installFakeConfig(cwd, "fake", config);

        var result = run(["fake"], cwd);
        expect(result.code).toBe(0);

        var content = fs.readFileSync(path.join(cwd, ".eslintrc"), "utf8");
        expect(JSON.parse(content)).toEqual(config);
    });

    it("should not overwrite existing .eslintrc without --force", function () {
        installFakeConfig(cwd, "fake", { rules: {} });
        fs.writeFileSync(path.join(cwd, ".eslintrc"), "original");

        var result = run(["fake"], cwd);
        expect(result.code).toBe(2);
        expect(result.stderr).toContain("--force");
        expect(fs.readFileSync(path.join(cwd, ".eslintrc"), "utf8")).toBe("original");
    });

    it("should overwrite existing .eslintrc with --force", function () {
        var config = { rules: { quotes: "error" } };
        installFakeConfig(cwd, "fake", config);
        fs.writeFileSync(path.join(cwd, ".eslintrc"), "original");

        var result = run(["fake", "--force"], cwd);
        expect(result.code).toBe(0);
        var content = fs.readFileSync(path.join(cwd, ".eslintrc"), "utf8");
        expect(JSON.parse(content)).toEqual(config);
    });
});
