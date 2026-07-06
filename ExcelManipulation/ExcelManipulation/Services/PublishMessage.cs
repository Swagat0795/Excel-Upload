using Azure.Messaging.ServiceBus;
using System.Text.Json;
using ExcelManipulation.Services.Interface;

namespace ExcelManipulation.Services
{
    public class PublishMessage : IPublishMessage
    {

        private readonly ServiceBusClient _client;
        private readonly ServiceBusSender _sender;

        public PublishMessage(ServiceBusClient client, IConfiguration configuration)
        {
            _client = client;
            string queueName = configuration.GetConnectionString("QueueName");
            _sender = _client.CreateSender(queueName);
        }

        public async Task PublishMessageAsync<T>(T payload) where T : class
        {
          
            //var options = new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };
            string jsonBody = JsonSerializer.Serialize(payload);

            var message = new ServiceBusMessage(jsonBody);
            
            await _sender.SendMessageAsync(message);
        }

    }
}
