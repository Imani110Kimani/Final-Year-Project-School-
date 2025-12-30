# This files contains your custom actions which can be used to run
# custom Python code.
#
# See this guide on how to implement these action:
# https://rasa.com/docs/rasa/custom-actions


# This is a simple example for a custom action which utters "Hello World!"


from typing import Any, Text, Dict, List
from rasa_sdk import Action, Tracker
from rasa_sdk.executor import CollectingDispatcher
import requests

class ActionInitiatePayment(Action):
	def name(self) -> Text:
		return "action_initiate_payment"

	def run(self, dispatcher: CollectingDispatcher,
			tracker: Tracker,
			domain: Dict[Text, Any]) -> List[Dict[Text, Any]]:
		# Extract phone number from latest user message
		phone = tracker.latest_message.get('text')
		# Optionally, extract orderId or amount from slots or context
		# order_id = tracker.get_slot('order_id')
		# amount = tracker.get_slot('amount')

		# Call backend payment API
		try:
			response = requests.post(
				"http://localhost:5000/payments/mpesa",  # Update port if needed
				json={
					"phone": phone,
					# "orderId": order_id,  # Add if needed
				},
				timeout=10
			)
			if response.status_code == 200:
				dispatcher.utter_message(text="Payment initiated! Please check your phone to complete the payment.")
			else:
				dispatcher.utter_message(text=f"Payment failed: {response.text}")
		except Exception as e:
			dispatcher.utter_message(text=f"Error contacting payment service: {e}")

		return []
