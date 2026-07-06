
namespace ExcelManipulation.Services.Interface
{
    public interface IPublishMessage
    {
        public Task PublishMessageAsync<T>(T payload) where T : class;
    }
}
