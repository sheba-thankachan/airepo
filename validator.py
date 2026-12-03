"""
AI Response Quality Validator

A reusable Python module that evaluates AI-generated responses against 
configurable validation rules.
"""

def validate_ai_response(response: str, rules: list) -> dict:
    """
    Evaluates an AI-generated response against a list of validation rules.
    
    Args:
        response (str): The AI-generated response.
        rules (list): A list of dictionaries, where each dictionary defines a rule.
                      Supported rule types: 'not_empty', 'required_keywords', 'length'.
    
    Returns:
        dict: A structured JSON-compatible dictionary containing validation results.
    """
    result = {
        "validation_status": "FAIL",
        "total_rules": 0,
        "passed_rules": 0,
        "failed_rules": 0,
        "validation_details": [],
        "error_message": None
    }
    
    try:
        if not isinstance(response, str):
            raise TypeError("Response must be a string.")
            
        if not isinstance(rules, list):
            raise TypeError("Rules must be a list of dictionaries.")
            
        result["total_rules"] = len(rules)
        
        for idx, rule in enumerate(rules):
            if not isinstance(rule, dict):
                raise TypeError(f"Rule at index {idx} is not a dictionary.")
                
            rule_type = rule.get("type")
            detail = {"rule": rule_type, "passed": False}
            
            try:
                if rule_type == "not_empty":
                    detail["passed"] = len(response.strip()) > 0
                    if not detail["passed"]:
                        detail["error"] = "Response is empty or contains only whitespace."
                        
                elif rule_type == "required_keywords":
                    keywords = rule.get("keywords", [])
                    if not isinstance(keywords, list):
                        raise TypeError("keywords must be a list of strings.")
                        
                    missing = [kw for kw in keywords if str(kw) not in response]
                    if not missing:
                        detail["passed"] = True
                    else:
                        detail["passed"] = False
                        detail["error"] = f"Missing required keywords: {', '.join(missing)}"
                        
                elif rule_type == "length":
                    min_len = rule.get("min")
                    max_len = rule.get("max")
                    
                    if min_len is not None and not isinstance(min_len, int):
                        raise TypeError("min length must be an integer.")
                    if max_len is not None and not isinstance(max_len, int):
                        raise TypeError("max length must be an integer.")
                    
                    passed = True
                    errors = []
                    
                    if min_len is not None:
                        if len(response) < min_len:
                            passed = False
                            errors.append(f"less than minimum length {min_len}")
                    if max_len is not None:
                        if len(response) > max_len:
                            passed = False
                            errors.append(f"greater than maximum length {max_len}")
                            
                    detail["passed"] = passed
                    if not passed:
                        detail["error"] = f"Response length {len(response)} is " + " and ".join(errors) + "."
                        
                else:
                    detail["passed"] = False
                    detail["error"] = f"Unsupported rule type: '{rule_type}'."
                    
            except Exception as e:
                detail["passed"] = False
                detail["error"] = f"Error evaluating rule: {str(e)}"
                
            result["validation_details"].append(detail)
            
            if detail["passed"]:
                result["passed_rules"] += 1
            else:
                result["failed_rules"] += 1
                
        # Determine final status
        if result["error_message"] is None:
            if result["failed_rules"] == 0:
                result["validation_status"] = "PASS"
            else:
                result["validation_status"] = "FAIL"
                
    except Exception as e:
        result["validation_status"] = "FAIL"
        result["error_message"] = str(e)
        
    return result
