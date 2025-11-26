import { RespuestaMsTarjetasDto } from '../../../../src/components/externals-rest/dto/respuesta-ms-tarjetas.dto';

describe('RespuestaMsTarjetasDto', () => {
  let respuestaMsTarjetasDto: RespuestaMsTarjetasDto;

  beforeEach(() => {
    respuestaMsTarjetasDto = new RespuestaMsTarjetasDto();
  });

  it('should create an instance', () => {
    expect(respuestaMsTarjetasDto).toBeTruthy();
  });

  it('should have a data property', () => {
    respuestaMsTarjetasDto.data = {};
    expect(respuestaMsTarjetasDto.data).toBeDefined();
  });

  it('should set the data property correctly', () => {
    const testData = { id: 1, name: 'John Doe' };
    respuestaMsTarjetasDto.data = testData;
    expect(respuestaMsTarjetasDto.data).toEqual(testData);
  });

});
