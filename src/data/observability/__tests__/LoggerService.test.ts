import { LoggerService } from "../LoggerService";

describe("LoggerService", () => {
  let spyLog: jest.SpyInstance;
  let spyWarn: jest.SpyInstance;
  let spyError: jest.SpyInstance;
  let spyInfo: jest.SpyInstance;

  beforeEach(() => {
    spyLog = jest.spyOn(console, "log").mockImplementation(() => {});
    spyWarn = jest.spyOn(console, "warn").mockImplementation(() => {});
    spyError = jest.spyOn(console, "error").mockImplementation(() => {});
    spyInfo = jest.spyOn(console, "info").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should log info messages correctly", () => {
    LoggerService.info("Test Info Message", { userId: "user-1" });
    expect(spyLog).toHaveBeenCalled();
  });

  it("should log warn messages correctly", () => {
    LoggerService.warn("Test Warning");
    expect(spyWarn).toHaveBeenCalled();
  });

  it("should log error messages with exception details", () => {
    LoggerService.error("Test Error", new Error("Sample exception"));
    expect(spyError).toHaveBeenCalled();
  });

  it("should log auth lifecycle events", () => {
    LoggerService.logAuthEvent("LOGIN_SUCCESS", "testuser");
    expect(spyLog).toHaveBeenCalled();
  });
});
