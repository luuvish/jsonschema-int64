#!/usr/bin/env python3
import json
import sys
from jsonschema import validate, ValidationError, Draft7Validator

# JSON Schema with int64 format
schema = {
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
}

# Test data with various int64 values
test_data = {
    "small_number": 42,
    "max_safe_integer": 9007199254740991,  # 2^53 - 1 (JavaScript MAX_SAFE_INTEGER)
    "beyond_safe_integer": 9007199254740992,  # 2^53
    "max_int64": 9223372036854775807,  # 2^63 - 1 (max signed int64)
    "negative_max_int64": -9223372036854775808  # -2^63 (min signed int64)
}

print("=" * 70)
print("Python int64 JSON Schema Validation Test")
print("=" * 70)
print(f"Python version: {sys.version}")
print()

print("Schema:")
print(json.dumps(schema, indent=2))
print()

print("Test Data:")
print(json.dumps(test_data, indent=2))
print()

print("Validation Result:")
try:
    validate(instance=test_data, schema=schema)
    print("✅ Validation successful!")
    print()
    
    print("Value Details:")
    for key, value in test_data.items():
        print(f"  {key}:")
        print(f"    Value: {value}")
        print(f"    Type: {type(value).__name__}")
        print(f"    Bit length: {value.bit_length()} bits")
        
        # Check if value fits in various integer ranges
        if -2147483648 <= value <= 2147483647:
            print(f"    Fits in int32: ✅")
        else:
            print(f"    Fits in int32: ❌")
            
        if -9223372036854775808 <= value <= 9223372036854775807:
            print(f"    Fits in int64: ✅")
        else:
            print(f"    Fits in int64: ❌")
        
        if abs(value) <= 9007199254740991:
            print(f"    Safe in JavaScript: ✅")
        else:
            print(f"    Safe in JavaScript: ❌ (exceeds MAX_SAFE_INTEGER)")
        print()
        
except ValidationError as e:
    print(f"❌ Validation failed: {e}")
    print()

# Test serialization and deserialization
print("=" * 70)
print("JSON Serialization Test")
print("=" * 70)

try:
    json_string = json.dumps(test_data)
    print("Serialized JSON:")
    print(json_string)
    print()
    
    parsed_data = json.loads(json_string)
    print("Deserialized data:")
    for key, value in parsed_data.items():
        print(f"  {key}: {value} (type: {type(value).__name__})")
    print()
    
    # Check if values are preserved
    print("Value preservation check:")
    all_preserved = True
    for key in test_data:
        original = test_data[key]
        parsed = parsed_data[key]
        preserved = original == parsed
        all_preserved = all_preserved and preserved
        print(f"  {key}: {'✅' if preserved else '❌'} (original: {original}, parsed: {parsed})")
    
    if all_preserved:
        print("\n✅ All values preserved correctly in Python!")
    else:
        print("\n❌ Some values were not preserved correctly!")
        
except Exception as e:
    print(f"❌ Error during serialization/deserialization: {e}")