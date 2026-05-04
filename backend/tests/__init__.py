# Tests package initialization
# This file makes the "tests" directory a Python package

import os
import sys

# Add parent directory to path for imports
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Test configuration
TEST_DATABASE_URL = "sqlite:///./data/test.db"

__all__ = ["TEST_DATABASE_URL"]