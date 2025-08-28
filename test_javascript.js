#!/usr/bin/env node
const Ajv = require('ajv');
const ajvFormats = require('ajv-formats');

// JSON Schema with int64 format
const schema = {
    "$schema": "http://json-schema.org/draft-07/schema#",
    "type": "object",
    "properties": {
        "small_number": {
            "type": "integer",
            "format": "int64"
        },
        "max_safe_integer": {
            "type": "integer",
            "format": "int64"
        },
        "beyond_safe_integer": {
            "type": "integer",
            "format": "int64"
        },
        "max_int64": {
            "type": "integer",
            "format": "int64"
        },
        "negative_max_int64": {
            "type": "integer",
            "format": "int64"
        }
    },
    "required": ["small_number", "max_safe_integer", "beyond_safe_integer", "max_int64", "negative_max_int64"]
};

// Test data with various int64 values
const testData = {
    small_number: 42,
    max_safe_integer: 9007199254740991,  // 2^53 - 1 (JavaScript MAX_SAFE_INTEGER)
    beyond_safe_integer: 9007199254740992,  // 2^53
    max_int64: 9223372036854775807,  // 2^63 - 1 (max signed int64) - PROBLEM IN JS!
    negative_max_int64: -9223372036854775808  // -2^63 (min signed int64) - PROBLEM IN JS!
};

console.log("=".repeat(70));
console.log("JavaScript int64 JSON Schema Validation Test");
console.log("=".repeat(70));
console.log(`Node.js version: ${process.version}`);
console.log(`JavaScript Number.MAX_SAFE_INTEGER: ${Number.MAX_SAFE_INTEGER}`);
console.log(`JavaScript Number.MIN_SAFE_INTEGER: ${Number.MIN_SAFE_INTEGER}`);
console.log();

console.log("Schema:");
console.log(JSON.stringify(schema, null, 2));
console.log();

console.log("Test Data:");
console.log(JSON.stringify(testData, null, 2));
console.log();

// Initialize AJV with formats
const ajv = new Ajv({ strict: false });
ajvFormats(ajv);

console.log("Validation Result:");
const validate = ajv.compile(schema);
const valid = validate(testData);

if (valid) {
    console.log("✅ Validation successful!");
} else {
    console.log("❌ Validation failed:");
    console.log(validate.errors);
}
console.log();

console.log("Value Details:");
for (const [key, value] of Object.entries(testData)) {
    console.log(`  ${key}:`);
    console.log(`    Value: ${value}`);
    console.log(`    Type: ${typeof value}`);
    console.log(`    toString(): ${value.toString()}`);
    
    // Check if value fits in various integer ranges
    if (value >= -2147483648 && value <= 2147483647) {
        console.log(`    Fits in int32: ✅`);
    } else {
        console.log(`    Fits in int32: ❌`);
    }
    
    if (Number.isSafeInteger(value)) {
        console.log(`    Safe integer in JavaScript: ✅`);
    } else {
        console.log(`    Safe integer in JavaScript: ❌ (precision may be lost!)`);
    }
    
    // Check actual vs expected value for known problematic numbers
    if (key === 'max_int64') {
        const expected = '9223372036854775807';
        const actual = value.toString();
        console.log(`    Expected: ${expected}`);
        console.log(`    Actual:   ${actual}`);
        console.log(`    Match: ${expected === actual ? '✅' : '❌ PRECISION LOST!'}`);
    }
    if (key === 'negative_max_int64') {
        const expected = '-9223372036854775808';
        const actual = value.toString();
        console.log(`    Expected: ${expected}`);
        console.log(`    Actual:   ${actual}`);
        console.log(`    Match: ${expected === actual ? '✅' : '❌ PRECISION LOST!'}`);
    }
    console.log();
}

// Test serialization and deserialization
console.log("=".repeat(70));
console.log("JSON Serialization Test");
console.log("=".repeat(70));

try {
    const jsonString = JSON.stringify(testData);
    console.log("Serialized JSON:");
    console.log(jsonString);
    console.log();
    
    const parsedData = JSON.parse(jsonString);
    console.log("Deserialized data:");
    for (const [key, value] of Object.entries(parsedData)) {
        console.log(`  ${key}: ${value} (type: ${typeof value})`);
    }
    console.log();
    
    // Check if values are preserved
    console.log("Value preservation check:");
    let allPreserved = true;
    for (const key of Object.keys(testData)) {
        const original = testData[key];
        const parsed = parsedData[key];
        const preserved = original === parsed;
        allPreserved = allPreserved && preserved;
        console.log(`  ${key}: ${preserved ? '✅' : '❌'} (original: ${original}, parsed: ${parsed})`);
    }
    
    if (allPreserved) {
        console.log("\n✅ All values preserved correctly in JavaScript!");
    } else {
        console.log("\n❌ Some values were not preserved correctly!");
    }
    
} catch (e) {
    console.log(`❌ Error during serialization/deserialization: ${e}`);
}

// Demonstrate the actual problem with large int64 values
console.log();
console.log("=".repeat(70));
console.log("⚠️  DEMONSTRATION OF INT64 PRECISION PROBLEM IN JAVASCRIPT");
console.log("=".repeat(70));

const actualMaxInt64 = 9223372036854775807n;  // Using BigInt
const jsMaxInt64 = 9223372036854775807;       // Regular number

console.log("Max int64 value (2^63 - 1):");
console.log(`  As BigInt:        ${actualMaxInt64}`);
console.log(`  As Number:        ${jsMaxInt64}`);
console.log(`  Are they equal?   ${actualMaxInt64.toString() === jsMaxInt64.toString() ? '✅' : '❌'}`);
console.log();

console.log("When you write 9223372036854775807 in JavaScript:");
console.log(`  It becomes: ${9223372036854775807}`);
console.log(`  Which is:   ${9223372036854775807 - Number(actualMaxInt64)} different from the actual value!`);
console.log();

console.log("Safe integer range in JavaScript:");
console.log(`  MIN_SAFE_INTEGER: ${Number.MIN_SAFE_INTEGER} (-2^53 + 1)`);
console.log(`  MAX_SAFE_INTEGER: ${Number.MAX_SAFE_INTEGER} (2^53 - 1)`);
console.log();
console.log("Any integer outside this range may lose precision in JavaScript!");

// Test with BigInt JSON parsing workaround
console.log();
console.log("=".repeat(70));
console.log("WORKAROUND: Using BigInt for large integers");
console.log("=".repeat(70));

const testDataWithBigInt = {
    small_number: 42,
    max_safe_integer: 9007199254740991,
    beyond_safe_integer: 9007199254740992,
    max_int64: "9223372036854775807",  // Store as string
    negative_max_int64: "-9223372036854775808"  // Store as string
};

console.log("Modified test data (large numbers as strings):");
console.log(JSON.stringify(testDataWithBigInt, null, 2));
console.log();

console.log("Parsing with BigInt:");
for (const [key, value] of Object.entries(testDataWithBigInt)) {
    if (typeof value === 'string' && /^-?\d+$/.test(value)) {
        const bigIntValue = BigInt(value);
        console.log(`  ${key}: ${bigIntValue}n (BigInt)`);
    } else {
        console.log(`  ${key}: ${value} (Number)`);
    }
}