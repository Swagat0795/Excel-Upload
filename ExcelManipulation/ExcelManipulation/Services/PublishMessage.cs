using Azure.Messaging.ServiceBus;
using ExcelManipulation.Services.Interface;
using Microsoft.Extensions.Logging;
using System.Text.Json;

namespace ExcelManipulation.Services
{
    public class PublishMessage : IPublishMessage
    {
        private readonly ServiceBusClient _client;
        private readonly ServiceBusSender _sender;
        private readonly ILogger<PublishMessage> _logger;

        public PublishMessage(ServiceBusClient client, IConfiguration configuration, ILogger<PublishMessage> logger)
        {
            _client = client;
            _logger = logger;

            var queueName = configuration["QueueName"] ?? configuration.GetConnectionString("QueueName");

            if (string.IsNullOrWhiteSpace(queueName))
            {
                throw new InvalidOperationException("Queue name is missing. Add QueueName to configuration.");
            }

            _sender = _client.CreateSender(queueName);
        }

        public async Task PublishMessageAsync<T>(T payload) where T : class
        {
          
            string jsonBody = JsonSerializer.Serialize(payload);

            var message = new ServiceBusMessage(jsonBody)
            {
                ContentType = "application/json"
            };

            _logger.LogInformation("Publishing message to Service Bus: {Message}", jsonBody);

            await _sender.SendMessageAsync(message);
        }
    }
}
