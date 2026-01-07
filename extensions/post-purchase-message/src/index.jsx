import {
    extend,
    render,
    BlockStack,
    Text,
    Button,
    View,
} from "@shopify/post-purchase-ui-extensions-react";

/**
 * 1. "ShouldRender" Hook: Decides IF the page shows up.
 *    - In a real app, you'd check storage or make an API call.
 *    - Here, we just always say "true".
 */
extend("Checkout::PostPurchase::ShouldRender", async ({ storage }) => {
    return { render: true };
});

/**
 * 2. "Render" Hook: The actual UI.
 */
render("Checkout::PostPurchase::Render", () => <App />);

function App() {
    return (
        <BlockStack spacing="loose" alignment="center">
            <View>
                <Text size="medium" emphasized>
                    Thank you for your order!
                </Text>
            </View>
            <View>
                <Text>
                    Here is a custom message for you. (Configured in Admin)
                </Text>
            </View>
            <Button
                onPress={() => {
                    // This tells Shopify "We are done, move to next page"
                    // In a real upsell, this would be 'submit' or 'accept'
                    console.log("Accepted");
                }}
            >
                Continue
            </Button>
        </BlockStack>
    );
}
