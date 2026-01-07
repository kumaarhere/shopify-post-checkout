import React, { useState, useEffect, useCallback } from "react";
import { createRoot } from "react-dom/client";
import {
    AppProvider,
    Page,
    Card,
    BlockStack,
    Text,
    TextField,
    Button,
    Banner,
    Layout,
} from "@shopify/polaris";
import "@shopify/polaris/build/esm/styles.css";

function App() {
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState(null);

    // 1. Fetch current settings on load
    useEffect(() => {
        async function fetchSettings() {
            setLoading(true);
            try {
                // App Bridge adds auth headers automatically to fetch requests
                const res = await fetch("/api/settings");
                const data = await res.json();
                if (data.postPurchaseMessage) {
                    setMessage(data.postPurchaseMessage);
                }
            } catch (err) {
                console.error(err);
                setToast({ error: true, message: "Failed to load settings" });
            } finally {
                setLoading(false);
            }
        }
        fetchSettings();
    }, []);

    // 2. Save settings
    const handleSave = useCallback(async () => {
        setSaving(true);
        setToast(null);
        try {
            const res = await fetch("/api/settings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ postPurchaseMessage: message }),
            });
            if (res.ok) {
                setToast({ error: false, message: "Settings saved!" });
            } else {
                throw new Error("Save failed");
            }
        } catch (err) {
            console.error(err);
            setToast({ error: true, message: "Failed to save settings" });
        } finally {
            setSaving(false);
        }
    }, [message]);

    return (
        <AppProvider i18n={{}}>
            <Page title="Post Purchase Settings">
                <Layout>
                    <Layout.Section>
                        {toast && (
                            <Banner
                                tone={toast.error ? "critical" : "success"}
                                onDismiss={() => setToast(null)}
                            >
                                {toast.message}
                            </Banner>
                        )}
                        <Card>
                            <BlockStack gap="400">
                                <Text variant="headingMd" as="h2">
                                    Configure Message
                                </Text>
                                <Text>
                                    This message will appear on the post-purchase page.
                                </Text>

                                <TextField
                                    label="Post-purchase message"
                                    value={message}
                                    onChange={setMessage}
                                    autoComplete="off"
                                    disabled={loading}
                                    multiline={3}
                                />

                                <Button
                                    variant="primary"
                                    loading={saving}
                                    onClick={handleSave}
                                    disabled={loading}
                                >
                                    Save Settings
                                </Button>
                            </BlockStack>
                        </Card>
                    </Layout.Section>
                </Layout>
            </Page>
        </AppProvider>
    );
}

const root = createRoot(document.getElementById("app"));
root.render(<App />);
