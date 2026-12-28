# EnvDoctor

A CLI tool for validating environment variables and detecting configuration issues. EnvDoctor compares your `.env` file against `.env.example` and validates values using configurable rules.

## Features

- **Variable Comparison**: Detect missing, extra, and matched environment variables
- **Configurable Validation**: Define custom validation rules via `.envdoctor.json`
- **Built-in Validators**:
  - Required variables (must be present and non-empty)
  - Number validation (integer, min/max constraints)
  - URL validation (HTTP/HTTPS only)
- **Security-Focused**: Never exposes environment variable values or secrets in output
- **Zero Configuration**: Works out of the box, opt into validation when ready
- **CLI and Library**: Use as a CLI tool or import as a library

## Installation

### Global Installation

```bash
npm install -g @tarikziads/envdoctor
```

### Local Installation

```bash
npm install --save-dev @tarikziads/envdoctor
```

### Using npx (No Installation)

```bash
npx @tarikziads/envdoctor check
```

## Quick Start

1. Create an `.env.example` file with your expected variables:

```bash
PORT=3000
DATABASE_URL=
API_KEY=
```

2. Create your actual `.env` file:

```bash
PORT=5000
DATABASE_URL=https://db.example.com
API_KEY=your-secret-key
```

3. Run EnvDoctor:

```bash
envdoctor check --env .env --example .env.example
```

## CLI Commands

### `envdoctor check`

Compare environment files and validate their values.

```bash
envdoctor check [options]
```

**Options:**

| Option | Description | Default |
|--------|-------------|---------|
| `--env <path>` | Environment file path | `.env` |
| `--example <path>` | Example environment file path | `.env.example` |
| `--config <path>` | Configuration file path | `.envdoctor.json` (if exists) |

**Examples:**

```bash
# Use default file names
envdoctor check

# Specify custom paths
envdoctor check --env .env.production --example .env.example

# Use custom configuration
envdoctor check --config ./configs/production.json
```

### `envdoctor init`

Initialize a new configuration file in the current directory.

```bash
envdoctor init
```

This creates `.envdoctor.json` with sample validation rules. The command will refuse to overwrite an existing configuration file.

## Configuration

Create a `.envdoctor.json` file in your project root to define validation rules:

```json
{
  "required": ["API_KEY", "DATABASE_URL"],
  "number": {
    "PORT": {
      "integer": true,
      "min": 1,
      "max": 65535
    }
  },
  "url": ["DATABASE_URL", "API_URL"]
}
```

### Configuration Reference

#### `required` (array of strings)

Variables that must be present and non-empty.

```json
{
  "required": ["API_KEY", "DATABASE_URL"]
}
```

#### `number` (object)

Number validation rules for specific variables.

Each variable can have:
- `integer` (boolean): Require integer values
- `min` (number): Minimum allowed value
- `max` (number): Maximum allowed value

```json
{
  "number": {
    "PORT": {
      "integer": true,
      "min": 1,
      "max": 65535
    },
    "TIMEOUT": {
      "min": 0
    }
  }
}
```

#### `url` (array of strings)

Variables that must be valid HTTP or HTTPS URLs.

```json
{
  "url": ["DATABASE_URL", "API_URL"]
}
```

## Examples

### Example 1: Basic Variable Comparison

**.env.example**
```bash
PORT=3000
DATABASE_URL=
JWT_SECRET=
```

**.env**
```bash
PORT=5000
DATABASE_URL=postgres://localhost/app
DEBUG=true
```

**Command:**
```bash
envdoctor check
```

**Output:**
```
EnvDoctor Report

Missing variables: 1
  - JWT_SECRET

Extra variables: 1
  - DEBUG

Matched variables: 2
  - PORT
  - DATABASE_URL

Validation issues: 0
```

### Example 2: With Number Validation

**.envdoctor.json**
```json
{
  "number": {
    "PORT": {
      "integer": true,
      "min": 1,
      "max": 65535
    }
  }
}
```

**.env**
```bash
PORT=abc
```

**Command:**
```bash
envdoctor check
```

**Output:**
```
Validation issues: 1
  - PORT: PORT must be a valid number (INVALID_NUMBER)
```

### Example 3: With URL Validation

**.envdoctor.json**
```json
{
  "url": ["DATABASE_URL"]
}
```

**.env**
```bash
DATABASE_URL=not-a-url
```

**Command:**
```bash
envdoctor check
```

**Output:**
```
Validation issues: 1
  - DATABASE_URL: DATABASE_URL must be a valid HTTP or HTTPS URL (INVALID_URL)
```

### Example 4: With Required Variables

**.envdoctor.json**
```json
{
  "required": ["API_KEY", "DATABASE_URL"]
}
```

**.env**
```bash
API_KEY=
DATABASE_URL=https://db.example.com
```

**Command:**
```bash
envdoctor check
```

**Output:**
```
Validation issues: 1
  - API_KEY: API_KEY is required (REQUIRED)
```

## Exit Codes

- `0`: No issues found
- `1`: Missing variables or validation issues detected

## Security Considerations

EnvDoctor is designed with security in mind:

- **No Secret Exposure**: Environment variable values are never included in validation results or CLI output
- **Validation-Only**: The tool validates configuration without exposing secrets
- **Local-First**: All validation happens locally; no network calls to external services

## Library Usage

You can also use EnvDoctor as a library in your TypeScript/JavaScript projects:

```typescript
import { checkEnv } from "@tarikziads/envdoctor";
import { RequiredValidator, NumberValidator, UrlValidator } from "@tarikziads/envdoctor";

const example = `
  PORT=3000
  DATABASE_URL=
`;

const actual = `
  PORT=5000
  DATABASE_URL=https://db.example.com
`;

const result = checkEnv(example, actual, [
  new RequiredValidator(["PORT", "DATABASE_URL"]),
  new NumberValidator([{ key: "PORT", integer: true, min: 1, max: 65535 }]),
  new UrlValidator(["DATABASE_URL"]),
]);

console.log(result);
// { missing: [], extra: [], matched: ["PORT", "DATABASE_URL"], validationIssues: [] }
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see the [LICENSE](LICENSE) file for details.
