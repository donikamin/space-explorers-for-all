//! The few things a browser does differently: the clock, saved files and bundled content.

/// Nanoseconds since 1970 (`SystemTime` panics in the browser).
#[cfg(not(target_arch = "wasm32"))]
pub fn now_nanos() -> u64 {
    std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_nanos() as u64).unwrap_or(0x9E37)
}
#[cfg(target_arch = "wasm32")]
pub fn now_nanos() -> u64 {
    // the browser clock has millisecond steps: mix in some randomness
    (js_sys::Date::now() * 1e6) as u64 ^ (js_sys::Math::random() * 1e9) as u64
}

/// Saves in the browser live in localStorage.
#[cfg(target_arch = "wasm32")]
pub mod storage {
    fn store() -> Option<web_sys::Storage> {
        web_sys::window()?.local_storage().ok()?
    }
    pub fn get(key: &str) -> Option<String> {
        store()?.get_item(key).ok()?
    }
    pub fn set(key: &str, value: &str) -> bool {
        store().is_some_and(|s| s.set_item(key, value).is_ok())
    }
    pub fn remove(key: &str) {
        if let Some(s) = store() {
            let _ = s.remove_item(key);
        }
    }
}

/// `assets/content/*.json`, compiled into the browser build (there is no file system).
#[cfg(target_arch = "wasm32")]
pub mod bundled {
    macro_rules! files {
        ($($f:literal),* $(,)?) => { &[$(($f, include_str!(concat!("../../../assets/content/", $f)))),*] };
    }
    const FILES: &[(&str, &str)] = files![
        "dialogs/ship.json",
        "dialogs/talk.json",
        "missions/ship.json",
        "npcs.json",
        "physics_cards.json",
        "planets/earth.json",
        "planets/jupiter.json",
        "planets/mars.json",
        "planets/mercury.json",
        "planets/moon.json",
        "planets/neptune.json",
        "planets/saturn.json",
        "planets/uranus.json",
        "planets/venus.json",
        "ship_rooms.json",
        "ui.json",
    ];
    fn rel(p: &std::path::Path) -> String {
        let s = p.to_string_lossy().into_owned();
        s.rsplit_once("content/").map(|x| x.1.to_string()).unwrap_or(s)
    }
    pub fn read(p: &std::path::Path) -> std::io::Result<String> {
        let r = rel(p);
        FILES.iter().find(|f| f.0 == r).map(|f| f.1.to_string()).ok_or_else(|| std::io::ErrorKind::NotFound.into())
    }
    pub fn exists(p: &std::path::Path) -> bool {
        let r = rel(p);
        FILES.iter().any(|f| f.0 == r)
    }
    pub fn list(dir: &std::path::Path) -> Vec<std::path::PathBuf> {
        let r = format!("{}/", rel(dir));
        FILES.iter().filter(|f| f.0.starts_with(&r)).map(|f| std::path::Path::new("assets/content").join(f.0)).collect()
    }
}
