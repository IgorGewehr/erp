//! Validation utilities

pub struct ValidationService;

impl ValidationService {
    /// Validate CPF
    pub fn validate_cpf(cpf: &str) -> bool {
        let digits: Vec<u32> = cpf
            .chars()
            .filter(|c| c.is_ascii_digit())
            .filter_map(|c| c.to_digit(10))
            .collect();

        if digits.len() != 11 {
            return false;
        }

        // Check for known invalid CPFs
        if digits.iter().all(|&d| d == digits[0]) {
            return false;
        }

        // First digit verification
        let sum: u32 = digits[..9]
            .iter()
            .enumerate()
            .map(|(i, &d)| d * (10 - i as u32))
            .sum();
        let remainder = (sum * 10) % 11;
        let first_digit = if remainder == 10 { 0 } else { remainder };

        if first_digit != digits[9] {
            return false;
        }

        // Second digit verification
        let sum: u32 = digits[..10]
            .iter()
            .enumerate()
            .map(|(i, &d)| d * (11 - i as u32))
            .sum();
        let remainder = (sum * 10) % 11;
        let second_digit = if remainder == 10 { 0 } else { remainder };

        second_digit == digits[10]
    }

    /// Validate CNPJ
    pub fn validate_cnpj(cnpj: &str) -> bool {
        let digits: Vec<u32> = cnpj
            .chars()
            .filter(|c| c.is_ascii_digit())
            .filter_map(|c| c.to_digit(10))
            .collect();

        if digits.len() != 14 {
            return false;
        }

        // Check for known invalid CNPJs
        if digits.iter().all(|&d| d == digits[0]) {
            return false;
        }

        let weights1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
        let weights2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

        // First digit verification
        let sum: u32 = digits[..12]
            .iter()
            .zip(weights1.iter())
            .map(|(&d, &w)| d * w)
            .sum();
        let remainder = sum % 11;
        let first_digit = if remainder < 2 { 0 } else { 11 - remainder };

        if first_digit != digits[12] {
            return false;
        }

        // Second digit verification
        let sum: u32 = digits[..13]
            .iter()
            .zip(weights2.iter())
            .map(|(&d, &w)| d * w)
            .sum();
        let remainder = sum % 11;
        let second_digit = if remainder < 2 { 0 } else { 11 - remainder };

        second_digit == digits[13]
    }
}
