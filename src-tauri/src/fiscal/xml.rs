//! XML processing utilities for fiscal documents

use quick_xml::Writer;
use std::io::Cursor;

/// Build XML element
pub fn build_element(name: &str, value: &str) -> String {
    format!("<{}>{}</{}>", name, value, name)
}

/// Build XML with attributes
pub fn build_element_with_attrs(name: &str, attrs: &[(&str, &str)], value: &str) -> String {
    let attrs_str: String = attrs
        .iter()
        .map(|(k, v)| format!(" {}=\"{}\"", k, v))
        .collect();

    format!("<{}{}>{}</{}>", name, attrs_str, value, name)
}

/// XML Writer helper
pub struct XmlBuilder {
    writer: Writer<Cursor<Vec<u8>>>,
}

impl XmlBuilder {
    pub fn new() -> Self {
        Self {
            writer: Writer::new(Cursor::new(Vec::new())),
        }
    }

    pub fn into_string(self) -> String {
        String::from_utf8(self.writer.into_inner().into_inner()).unwrap_or_default()
    }
}

impl Default for XmlBuilder {
    fn default() -> Self {
        Self::new()
    }
}
