import { describe, it, expect } from "vitest";
import { configToValidators } from "../src/core/config-to-validators.js";
import { RequiredValidator } from "../src/validators/required-validator.js";
import { NumberValidator } from "../src/validators/number-validator.js";
import { UrlValidator } from "../src/validators/url-validator.js";

describe("config-to-validators", () => {
  it("should return empty array for empty config", () => {
    const config = {};

    const validators = configToValidators(config);

    expect(validators).toEqual([]);
  });

  it("should create RequiredValidator from required field", () => {
    const config = {
      required: ["API_KEY", "DATABASE_URL"],
    };

    const validators = configToValidators(config);

    expect(validators).toHaveLength(1);
    expect(validators[0]).toBeInstanceOf(RequiredValidator);
  });

  it("should create NumberValidator from number field", () => {
    const config = {
      number: {
        PORT: {
          integer: true,
          min: 1,
          max: 65535,
        },
      },
    };

    const validators = configToValidators(config);

    expect(validators).toHaveLength(1);
    expect(validators[0]).toBeInstanceOf(NumberValidator);
  });

  it("should create UrlValidator from url field", () => {
    const config = {
      url: ["DATABASE_URL", "API_URL"],
    };

    const validators = configToValidators(config);

    expect(validators).toHaveLength(1);
    expect(validators[0]).toBeInstanceOf(UrlValidator);
  });

  it("should create multiple validators", () => {
    const config = {
      required: ["API_KEY"],
      number: {
        PORT: {
          integer: true,
          min: 1,
          max: 65535,
        },
      },
      url: ["DATABASE_URL"],
    };

    const validators = configToValidators(config);

    expect(validators).toHaveLength(3);
    expect(validators[0]).toBeInstanceOf(RequiredValidator);
    expect(validators[1]).toBeInstanceOf(NumberValidator);
    expect(validators[2]).toBeInstanceOf(UrlValidator);
  });

  it("should skip empty required array", () => {
    const config = {
      required: [],
    };

    const validators = configToValidators(config);

    expect(validators).toEqual([]);
  });

  it("should skip empty number object", () => {
    const config = {
      number: {},
    };

    const validators = configToValidators(config);

    expect(validators).toEqual([]);
  });

  it("should skip empty url array", () => {
    const config = {
      url: [],
    };

    const validators = configToValidators(config);

    expect(validators).toEqual([]);
  });

  it("should convert number rules correctly", () => {
    const config = {
      number: {
        PORT: {
          integer: true,
          min: 1,
          max: 65535,
        },
        TIMEOUT: {
          min: 0,
        },
      },
    };

    const validators = configToValidators(config);

    expect(validators).toHaveLength(1);
    expect(validators[0]).toBeInstanceOf(NumberValidator);

    const numberValidator = validators[0] as NumberValidator;
    const env = new Map([
      ["PORT", "3000"],
      ["TIMEOUT", "5000"],
    ]);

    const issues = numberValidator.validate(env);
    expect(issues).toEqual([]);
  });

  it("should handle partial number rules", () => {
    const config = {
      number: {
        PORT: {
          integer: true,
        },
      },
    };

    const validators = configToValidators(config);

    expect(validators).toHaveLength(1);
    expect(validators[0]).toBeInstanceOf(NumberValidator);
  });
});
